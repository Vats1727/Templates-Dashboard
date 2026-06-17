<?php

require_once __DIR__ . '/../controllers/PaymentController.php';

$paymentController = new PaymentController();

global $router;

$router->get('/payments', [$paymentController, 'getPayments']);
$router->post('/payments', [$paymentController, 'createPayment']);
$router->put('/payments/(\d+)', [$paymentController, 'updatePayment']);
$router->delete('/payments/(\d+)', [$paymentController, 'deletePayment']);
