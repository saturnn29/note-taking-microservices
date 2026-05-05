package service_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"vietnguyendang.com/order/internal/model"
	"vietnguyendang.com/order/internal/service"
)

type MockOrderRepository struct {
	mock.Mock
}

func (m *MockOrderRepository) Create(order *model.Order) error {
	args := m.Called(order)
	return args.Error(0)
}

func (m *MockOrderRepository) FindByID(id uint) (*model.Order, error) {
	args := m.Called(id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.Order), args.Error(1)
}

func TestCreateOrder_Success(t *testing.T) {
	mockRepo := new(MockOrderRepository)
	svc := service.NewOrderService(mockRepo)

	mockRepo.On("Create", mock.Anything).Return(nil)

	req := model.CreateOrderRequest{}
	req.Items = []struct {
		ProductID uint `json:"product_id" binding:"required"`
		Quantity  int  `json:"quantity" binding:"required"`
	}{
		{ProductID: 1, Quantity: 2},
	}

	order, err := svc.CreateOrder(1, req)

	assert.NoError(t, err)
	assert.NotNil(t, order)
	assert.Equal(t, uint(1), order.UserID)
	assert.Equal(t, "processing", order.Status)
	assert.Len(t, order.Items, 1)
	mockRepo.AssertExpectations(t)
}

func TestGetOrder_Success(t *testing.T) {
	mockRepo := new(MockOrderRepository)
	svc := service.NewOrderService(mockRepo)

	mockOrder := &model.Order{
		ID:     1,
		UserID: 1,
		Status: "completed",
	}

	mockRepo.On("FindByID", uint(1)).Return(mockOrder, nil)

	order, err := svc.GetOrder(1)

	assert.NoError(t, err)
	assert.NotNil(t, order)
	assert.Equal(t, "completed", order.Status)
	mockRepo.AssertExpectations(t)
}
