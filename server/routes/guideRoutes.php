<?php

require_once __DIR__ . '/../controllers/GuideController.php';

$guideController = new GuideController();

global $router;

$router->get('/guide', [$guideController, 'getGuide']);
$router->post('/guide', [$guideController, 'saveGuide']);
