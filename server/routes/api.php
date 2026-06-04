<?php

require_once __DIR__ . '/../core/Router.php';

$router = new Router();

// Load all route files
require_once "userRoutes.php";
require_once "categoryRoutes.php";
require_once "projectRoutes.php";
require_once "guideRoutes.php";

// Finally resolve
$router->resolve();
