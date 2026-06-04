<?php

require_once __DIR__ . '/../controllers/UserController.php';

$userController = new UserController();

global $router;

$router->post('/register', [$userController, 'register']);
$router->post('/login', [$userController, 'login']);
$router->post('/forgot-password', [$userController, 'forgotPassword']);
$router->post('/reset-password', [$userController, 'resetPassword']);
$router->post('/change-password-direct', [$userController, 'changePasswordDirect']);
$router->get('/check-auth', [$userController, 'checkAuth']);

// Accept logout via both GET and POST
$router->get('/logout', [$userController, 'logout']);
$router->post('/logout', [$userController, 'logout']);

$router->get('/users', [$userController, 'getUsers']);
$router->post('/users', [$userController, 'createUser']);
$router->put('/users/(\d+)', [$userController, 'updateUser']);
$router->delete('/users/(\d+)', [$userController, 'deleteUser']);
