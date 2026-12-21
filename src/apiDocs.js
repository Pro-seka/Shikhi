// API docs page: Swagger UI (Apache-2.0, served from our own build, no CDN) reading public/openapi.json.
// Try it out calls the real /api on this site with the visitor's own session cookie.
import SwaggerUIBundle from 'swagger-ui-dist/swagger-ui-es-bundle.js'
import 'swagger-ui-dist/swagger-ui.css'

SwaggerUIBundle({ url: '/openapi.json', dom_id: '#swagger-ui', deepLinking: true, tryItOutEnabled: false, withCredentials: true })
