<?php

require_once __DIR__ . '/../controllers/ProjectController.php';

$projectController = new ProjectController();

global $router;

// 1. Specific project sub-resource routes (Must be registered BEFORE generic projects/:id catch-all)
$router->put('/projects/(.+)/details', [$projectController, 'updateDetails']);
$router->post('/projects/(.+)/screenshots', [$projectController, 'uploadScreenshot']);
$router->delete('/projects/(.+)/screenshots', [$projectController, 'deleteScreenshot']);
$router->put('/projects/(.+)/screenshots/descriptions', [$projectController, 'updateScreenshotDescriptions']);
$router->post('/projects/(.+)/preview-image', [$projectController, 'uploadPreviewImage']);
$router->delete('/projects/(.+)/preview-image', [$projectController, 'deletePreviewImage']);

// 2. Generic project resources routes
$router->get('/projects', [$projectController, 'getProjects']);
$router->put('/projects/(.+)', [$projectController, 'updateProject']);
$router->delete('/projects/(.+)', [$projectController, 'deleteProject']);

// 3. Global project upload, checkout & license verify routes
$router->post('/upload', [$projectController, 'upload']);
$router->post('/pay', [$projectController, 'pay']);
$router->post('/verify-license', [$projectController, 'verifyLicense']);
$router->get('/download/(.+)', [$projectController, 'download']);
