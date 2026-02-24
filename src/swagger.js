const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Enterprise Helpdesk Service API',
            version: '2.0.0',
            description: 'RESTful backend service for enterprise-grade helpdesk and request management'
        },
        servers: [{ url: 'http://localhost:3000' }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                Role: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string', enum: ['MANAGER', 'SUPPORT', 'USER'] }
                    }
                },
                Member: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        role: { $ref: '#/components/schemas/Role' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                ServiceRequest: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        description: { type: 'string' },
                        status: { type: 'string', enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] },
                        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
                        created_by: { $ref: '#/components/schemas/Member' },
                        assigned_to: { $ref: '#/components/schemas/Member' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                Reply: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        comment: { type: 'string' },
                        user: { $ref: '#/components/schemas/Member' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                }
            }
        },
        paths: {
            '/auth/login': {
                post: {
                    tags: ['Authentication'],
                    summary: 'Authenticate and generate access token',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: { type: 'string', format: 'email', example: 'admin@example.com' },
                                        password: { type: 'string', minLength: 6, example: 'admin123' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' } } } } } },
                        '401': { description: 'Unauthorized' }
                    }
                }
            },
            '/users': {
                post: {
                    tags: ['Members'],
                    summary: 'Register a new member (MANAGER only)',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['name', 'email', 'password', 'role'],
                                    properties: {
                                        name: { type: 'string' },
                                        email: { type: 'string', format: 'email' },
                                        password: { type: 'string', minLength: 6 },
                                        role: { type: 'string', enum: ['MANAGER', 'SUPPORT', 'USER'] }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Member' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' }
                    }
                },
                get: {
                    tags: ['Members'],
                    summary: 'Retrieve all registered members (MANAGER only)',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Member' } } } } },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' }
                    }
                }
            },
            '/tickets': {
                post: {
                    tags: ['Service Requests'],
                    summary: 'Open a new service request (USER, MANAGER)',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['title', 'description', 'priority'],
                                    properties: {
                                        title: { type: 'string', minLength: 5 },
                                        description: { type: 'string', minLength: 10 },
                                        priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServiceRequest' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' }
                    }
                },
                get: {
                    tags: ['Service Requests'],
                    summary: 'Fetch service requests (MANAGER=all, SUPPORT=delegated, USER=own)',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/ServiceRequest' } } } } },
                        '401': { description: 'Unauthorized' }
                    }
                }
            },
            '/tickets/{id}/assign': {
                patch: {
                    tags: ['Service Requests'],
                    summary: 'Delegate a service request to a member (MANAGER, SUPPORT)',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: {
                        required: true,
                        content: { 'application/json': { schema: { type: 'object', required: ['userId'], properties: { userId: { type: 'string' } } } } }
                    },
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServiceRequest' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                }
            },
            '/tickets/{id}/status': {
                patch: {
                    tags: ['Service Requests'],
                    summary: 'Change the state of a service request (MANAGER, SUPPORT)',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: {
                        required: true,
                        content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] } } } } }
                    },
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/ServiceRequest' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                }
            },
            '/tickets/{id}': {
                delete: {
                    tags: ['Service Requests'],
                    summary: 'Remove a service request permanently (MANAGER only)',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: {
                        '204': { description: 'No Content' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                }
            },
            '/tickets/{id}/comments': {
                post: {
                    tags: ['Replies'],
                    summary: 'Post a reply on a service request',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: {
                        required: true,
                        content: { 'application/json': { schema: { type: 'object', required: ['comment'], properties: { comment: { type: 'string' } } } } }
                    },
                    responses: {
                        '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Reply' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                },
                get: {
                    tags: ['Replies'],
                    summary: 'Fetch all replies for a service request',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Reply' } } } } },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                }
            },
            '/comments/{id}': {
                patch: {
                    tags: ['Replies'],
                    summary: 'Modify an existing reply (author or MANAGER)',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    requestBody: {
                        required: true,
                        content: { 'application/json': { schema: { type: 'object', required: ['comment'], properties: { comment: { type: 'string' } } } } }
                    },
                    responses: {
                        '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Reply' } } } },
                        '400': { description: 'Bad Request' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                },
                delete: {
                    tags: ['Replies'],
                    summary: 'Remove a reply permanently (author or MANAGER)',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                    responses: {
                        '204': { description: 'No Content' },
                        '401': { description: 'Unauthorized' },
                        '403': { description: 'Forbidden' },
                        '404': { description: 'Not Found' }
                    }
                }
            }
        }
    },
    apis: []
};

module.exports = swaggerJsdoc(options);
