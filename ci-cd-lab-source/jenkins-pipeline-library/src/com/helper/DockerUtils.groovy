package com.helper



class DockerUtils implements Serializable {

    def steps

    DockerUtils(steps) {
        this.steps = steps
    }

    def generateImageTag(String branch, String gitTag, String buildNum) {
        if (gitTag != null && !gitTag.isEmpty()) {
            return gitTag
        } else if (branch == "main") {
            return "prod-${buildNum}"
        } else {
            def prefix = branch ?: "build"
            return "${prefix}-${buildNum}"
        }
    }
}