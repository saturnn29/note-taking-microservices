package service_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"vietnguyendang.com/product/internal/model"
	"vietnguyendang.com/product/internal/service"
)

type MockProductRepository struct {
	mock.Mock
}

func (m *MockProductRepository) Create(product *model.Product) error {
	args := m.Called(product)
	return args.Error(0)
}

func (m *MockProductRepository) FindAll() ([]model.Product, error) {
	args := m.Called()
	return args.Get(0).([]model.Product), args.Error(1)
}

func (m *MockProductRepository) FindByID(id uint) (*model.Product, error) {
	args := m.Called(id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.Product), args.Error(1)
}

func TestCreateProduct_Success(t *testing.T) {
	mockRepo := new(MockProductRepository)
	svc := service.NewProductService(mockRepo)

	mockRepo.On("Create", mock.Anything).Return(nil)

	req := model.CreateProductRequest{
		Name:  "Laptop",
		Price: 1500.0,
		Stock: 10,
	}

	product, err := svc.CreateProduct(req)

	assert.NoError(t, err)
	assert.NotNil(t, product)
	assert.Equal(t, "Laptop", product.Name)
	mockRepo.AssertExpectations(t)
}

func TestGetProduct_Success(t *testing.T) {
	mockRepo := new(MockProductRepository)
	svc := service.NewProductService(mockRepo)

	mockProduct := &model.Product{
		ID:    1,
		Name:  "Phone",
		Price: 500.0,
	}

	mockRepo.On("FindByID", uint(1)).Return(mockProduct, nil)

	product, err := svc.GetProduct(1)

	assert.NoError(t, err)
	assert.NotNil(t, product)
	assert.Equal(t, "Phone", product.Name)
	mockRepo.AssertExpectations(t)
}
