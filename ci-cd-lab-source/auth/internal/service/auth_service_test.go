package service_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"vietnguyendang.com/auth/internal/config"
	"vietnguyendang.com/auth/internal/model"
	"vietnguyendang.com/auth/internal/service"
)

// MockUserRepository is a mock implementation of repository.UserRepository
type MockUserRepository struct {
	mock.Mock
}

func (m *MockUserRepository) Create(user *model.User) error {
	args := m.Called(user)
	return args.Error(0)
}

func (m *MockUserRepository) FindByUsername(username string) (*model.User, error) {
	args := m.Called(username)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.User), args.Error(1)
}

func (m *MockUserRepository) FindByID(id uint) (*model.User, error) {
	args := m.Called(id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.User), args.Error(1)
}

func TestRegister_Success(t *testing.T) {
	mockRepo := new(MockUserRepository)
	cfg := &config.Config{}
	cfg.JWT.Secret = "test_secret"
	cfg.JWT.Expiry = 1
	svc := service.NewAuthService(mockRepo, cfg)

	mockRepo.On("Create", mock.Anything).Return(nil)

	req := model.RegisterRequest{
		Username: "testuser",
		Password: "password123",
		Email:    "test@example.com",
	}

	user, err := svc.Register(req)

	assert.NoError(t, err)
	assert.NotNil(t, user)
	assert.Equal(t, req.Username, user.Username)
	mockRepo.AssertExpectations(t)
}

func TestLogin_Success(t *testing.T) {
	mockRepo := new(MockUserRepository)
	cfg := &config.Config{}
	cfg.JWT.Secret = "test_secret"
	cfg.JWT.Expiry = 1
	svc := service.NewAuthService(mockRepo, cfg)

	hashedPassword := "$2a$10$1FUGFWlYrzBi0gby66mO6OnA24bxG2A.DvmKEdlWWimyD05xb1C8i" // "password123"
	mockUser := &model.User{
		ID:       1,
		Username: "testuser",
		Password: hashedPassword,
	}

	mockRepo.On("FindByUsername", "testuser").Return(mockUser, nil)

	req := model.LoginRequest{
		Username: "testuser",
		Password: "password123",
	}

	token, user, err := svc.Login(req)

	assert.NoError(t, err)
	assert.NotNil(t, user)
	assert.NotEmpty(t, token)
	assert.Equal(t, "testuser", user.Username)
	mockRepo.AssertExpectations(t)
}

func TestLogin_InvalidCredentials(t *testing.T) {
	mockRepo := new(MockUserRepository)
	cfg := &config.Config{}
	svc := service.NewAuthService(mockRepo, cfg)

	mockRepo.On("FindByUsername", "wronguser").Return(nil, assert.AnError)

	req := model.LoginRequest{
		Username: "wronguser",
		Password: "password123",
	}

	token, user, err := svc.Login(req)

	assert.Error(t, err)
	assert.Empty(t, token)
	assert.Nil(t, user)
	assert.Equal(t, "invalid credentials", err.Error())
}
