<?php

require_once __DIR__ . '/../controllers/CategoryController.php';

$categoryController = new CategoryController();

global $router;

$router->get('/categories', [$categoryController, 'getCategories']);
$router->post('/categories', [$categoryController, 'createCategory']);
$router->put('/categories/(\d+)', [$categoryController, 'updateCategory']);
$router->delete('/categories/(\d+)', [$categoryController, 'deleteCategory']);
