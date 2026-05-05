import com.helper.DockerUtils

def call(Map config = [:]) {
    def serviceName = config.serviceName
    def dockerHubUsername = config.dockerHubUsername ?: 'duylinh29'
    def credentialsId = config.credentialsId ?: 'docker-hub-creds'
    def dockerUtils = new DockerUtils(this)
    
    // Infrastructure Repository Configuration
    def infraRepo = config.infraRepo ?: "git@gitlab.com:nguyendangviet12022004/ci-cd-lab-infrastructure.git"
    def infraCredentialsId = config.infraCredentialsId ?: 'infra-ssh-creds'
    def infraUserEmail = config.infraUserEmail ?: 'viet.ngdang.dev@gmail.com'
    def infraUserName = config.infraUserName ?: 'nguyendangviet12022004'
    def valuesFilePath = config.valuesFilePath ?: 'k8s/lab/values.yaml'
    
    def gitTag = env.GIT_TAG ?: env.TAG_NAME
    def imageTag = dockerUtils.generateImageTag(env.BRANCH_NAME, gitTag, env.BUILD_NUMBER)
    def dockerImage = "${dockerHubUsername}/${serviceName}:${imageTag}"
    
    pipeline {
        agent any
        environment {
            DOCKER_IMAGE = "${dockerImage}"
            // Tool names should match your Jenkins Global Tool Configuration
            SCANNER_HOME = tool 'SonarQubeScanner'
        }
        stages {
            stage('Initialize') {
                steps {
                    echo "Starting CI for ${serviceName} on branch ${env.BRANCH_NAME}"
                }
            }

            stage('Go Test') {
                agent {
                    docker { image 'golang:1.25.9-alpine' }
                }
                steps {
                    dir(serviceName) {
                        sh "go test -v ./..."
                    }
                }
            }

            stage('SonarQube Analysis') {
                steps {
                    dir(serviceName) {
                        withSonarQubeEnv('SonarQube') {
                            sh "${SCANNER_HOME}/bin/sonar-scanner \
                                -Dsonar.projectKey=${serviceName} \
                                -Dsonar.sources=. \
                                -Dsonar.host.url=${SONAR_HOST_URL} \
                                -Dsonar.login=${SONAR_AUTH_TOKEN}"
                        }
                    }
                }
            }

            stage('OWASP Dependency Check') {
                steps {
                    dependencyCheck additionalArguments: "--scan ${serviceName} --format HTML --format XML", odcInstallation: 'DP-Check'
                    dependencyCheckPublisher pattern: '**/dependency-check-report.xml'
                }
            }
            
            stage('Go Build') {
                agent {
                    docker { image 'golang:1.25.9-alpine' }
                }
                steps {
                    dir(serviceName) {
                        sh "CGO_ENABLED=0 GOOS=linux go build -o ${serviceName}-api ./cmd/api/main.go"
                        archiveArtifacts artifacts: "${serviceName}-api", fingerprint: true
                    }
                }
            }

            stage('Docker Build') {
                steps {
                    dir(serviceName) {
                        sh "docker build -t ${DOCKER_IMAGE} -f deployments/Dockerfile ."
                    }
                }
            }

            stage('Trivy Image Scan') {
                steps {
                    // Fail the build if HIGH or CRITICAL vulnerabilities are found
                    sh "trivy image --exit-code 1 --severity HIGH,CRITICAL ${DOCKER_IMAGE}"
                }
            }

            stage('Push to Docker Hub') {
                // Only push if we are on the main branch or it's a tag, 
                // or if you want to push PR images too (as requested)
                steps {
                    script {
                        withCredentials([usernamePassword(credentialsId: credentialsId, passwordVariable: 'DOCKER_PASSWORD', usernameVariable: 'DOCKER_USERNAME')]) {
                            sh "echo \$DOCKER_PASSWORD | docker login -u \$DOCKER_USERNAME --password-stdin"
                            sh "docker push ${DOCKER_IMAGE}"
                            sh "docker logout"
                        }
                    }
                }
            }

            // stage('Update CD Configuration') {
            //     // This triggers the CD by updating the infra repo
            //     when {
            //         branch 'main'
            //     }
            //     steps {
            //         sshagent([infraCredentialsId]) {
            //             script {
            //                 def infraDir = "infra-repo-temp"
            //                 sh "rm -rf ${infraDir}"
            //                 sh "git clone ${infraRepo} ${infraDir}"

            //                 dir(infraDir) {
            //                     // Using yq to update the specific service tag
            //                     sh "yq -i '.services.${serviceName}.image.tag = \"${imageTag}\"' ${valuesFilePath}"

            //                     sh """
            //                         git config user.email \"${infraUserEmail}\"
            //                         git config user.name \"${infraUserName}\"
            //                         git add .
            //                         if ! git diff --cached --quiet; then
            //                             git commit -m \"chore: update ${serviceName} image to ${imageTag} [skip ci]\"
            //                             git push origin main
            //                         else
            //                             echo \"No changes to commit\"
            //                         fi
            //                     """
            //                 }
            //             }
            //         }
            //     }
            // }
        }

        post {
            always {
                cleanWs()
            }
            success {
                echo "CI/CD Pipeline finished successfully for ${serviceName}"
            }
            failure {
                echo "CI/CD Pipeline failed for ${serviceName}. Check logs for details."
            }
        }
    }
}
