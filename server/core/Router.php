<?php

class Router
{
    private $routes = [];

    public function get($path, $callback)
    {
        $this->routes['GET'][$path] = $callback;
    }

    public function post($path, $callback)
    {
        $this->routes['POST'][$path] = $callback;
    }

    public function put($path, $callback)
    {
        $this->routes['PUT'][$path] = $callback;
    }

    public function delete($path, $callback)
    {
        $this->routes['DELETE'][$path] = $callback;
    }

    public function resolve()
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

        // 🔥 REMOVE BASE PATH AUTOMATICALLY
        $scriptName = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
        $uri = str_replace('\\', '/', $uri);
        
        // Remove script subfolder if it exists in the URI
        if ($scriptName !== '/' && $scriptName !== '') {
            $uri = str_replace($scriptName, '', $uri);
        }

        // Handle root "/"
        $uri = '/' . trim($uri, '/');

        // 1. Check exact match first
        if (isset($this->routes[$method][$uri])) {
            call_user_func($this->routes[$method][$uri]);
            return;
        }

        // 2. Check regex matches (dynamic paths)
        if (isset($this->routes[$method])) {
            foreach ($this->routes[$method] as $routePath => $callback) {
                $pattern = '#^' . str_replace('/', '\/', $routePath) . '$#';
                if (@preg_match($pattern, $uri, $matches)) {
                    array_shift($matches); // remove the full match
                    call_user_func_array($callback, $matches);
                    return;
                }
            }
        }

        // 3. Fallback: Route not found
        http_response_code(404);
        echo json_encode([
            "status" => "error",
            "message" => "Route not found",
            "debug_uri" => $uri
        ]);
    }
}
