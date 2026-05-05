package service

import (
	"vietnguyendang.com/product/internal/model"
	"vietnguyendang.com/product/internal/repository"
)

type ProductService interface {
	CreateProduct(req model.CreateProductRequest) (*model.Product, error)
	GetAllProducts() ([]model.Product, error)
	GetProduct(id uint) (*model.Product, error)
}

type productService struct {
	repo repository.ProductRepository
}

func NewProductService(repo repository.ProductRepository) ProductService {
	return &productService{repo: repo}
}

func (s *productService) CreateProduct(req model.CreateProductRequest) (*model.Product, error) {
	product := &model.Product{
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Stock:       req.Stock,
	}
	if err := s.repo.Create(product); err != nil {
		return nil, err
	}
	return product, nil
}

func (s *productService) GetAllProducts() ([]model.Product, error) {
	return s.repo.FindAll()
}

func (s *productService) GetProduct(id uint) (*model.Product, error) {
	return s.repo.FindByID(id)
}
