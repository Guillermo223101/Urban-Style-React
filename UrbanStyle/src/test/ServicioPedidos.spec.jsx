
import { crearPedido } from '../services/servicioPedidos.js';

describe('Servicio de pedidos UrbanStyle', () => {

    let fetchOriginal;

    beforeEach(() => { fetchOriginal = window.fetch });

    afterEach(() => { window.fetch = fetchOriginal });

    // PRUEBA 7
    it('Rechaza pedidos sin iniciar sesion', async () => {

        const carrito = [
            { productoId: '1', talla: 'M', cantidad: 1 }
        ];

        await expectAsync(
            crearPedido(carrito, '')
        ).toBeRejectedWithError(
            'Debes iniciar sesion para comprar'
        );
    });

    // PRUEBA 8
    it('Rechaza un carrito vacio', async () => {

        await expectAsync(
            crearPedido([], 'token-prueba')
        ).toBeRejectedWithError(
            'El carrito esta vacio'
        );
    });

    // PRUEBA 9
    it('Envia el ID original del producto y el JWT', async () => {

        const pedidoSimulado = {
            id: 'pedido-prueba',
            estado: 'PENDIENTE',
            total: 45980
        };

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.resolve({
                    ok: true,
                    status: 201,
                    json: async () => pedidoSimulado
                })
            );

        const carrito = [{
            id: '1-M',
            productoId: '1',
            talla: 'M',
            cantidad: 2
        }];

        const resultado = await crearPedido(
            carrito,
            'token-prueba'
        );

        expect(window.fetch).toHaveBeenCalledWith(
            'http://localhost:8080/api/v1/pedidos',
            jasmine.objectContaining({
                method: 'POST',
                headers: jasmine.objectContaining({
                    Authorization: 'Bearer token-prueba'
                }),
                body: JSON.stringify({
                    detalles: [{
                        productoId: '1',
                        talla: 'M',
                        cantidad: 2
                    }]
                })
            })
        );

        expect(resultado).toEqual(pedidoSimulado);
    });

    // PRUEBA 10
    it('Identifica el error HTTP 401', async () => {

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.resolve({
                    ok: false,
                    status: 401
                })
            );

        let errorCapturado;

        try {
            await crearPedido(
                [{ productoId: '1', talla: 'M', cantidad: 1 }],
                'token-invalido'
            );
        } catch (error) {
            errorCapturado = error;
        }

        expect(errorCapturado).toBeDefined();
        expect(errorCapturado.codigoHttp).toBe(401);
    });

    // PRUEBA 11
    it('Rechaza pedidos con usuario sin permisos HTTP 403', async () => {

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.resolve({
                    ok: false,
                    status: 403
                })
            );

        const carrito = [
            { productoId: '1', talla: 'M', cantidad: 1 }
        ];

        await expectAsync(
            crearPedido(carrito, 'token-vendedor')
        ).toBeRejectedWithError(
            'Tu usuario no tiene permisos para crear pedidos'
        );
    });

    // PRUEBA 12
    it('Rechaza pedidos con datos invalidos HTTP 400', async () => {

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.resolve({
                    ok: false,
                    status: 400
                })
            );

        const carrito = [
            { productoId: '1', talla: 'M', cantidad: -2 }
        ];

        await expectAsync(
            crearPedido(carrito, 'token-cliente')
        ).toBeRejectedWithError(
            'El pedido contiene datos invalidos'
        );
    });

    // PRUEBA 13
    it('Detecta productos inexistentes HTTP 404', async () => {

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.resolve({
                    ok: false,
                    status: 404
                })
            );

        const carrito = [
            {
                productoId: 'producto-inexistente',
                talla: 'M',
                cantidad: 1
            }
        ];

        await expectAsync(
            crearPedido(carrito, 'token-cliente')
        ).toBeRejectedWithError(
            'Uno de los productos ya no existe'
        );
    });

    // PRUEBA 14
    it('Maneja errores de conexion con Spring Boot', async () => {

        window.fetch = jasmine.createSpy('fetch')
            .and.returnValue(
                Promise.reject(new Error('Conexion interrumpida'))
            );

        const carrito = [
            { productoId: '1', talla: 'M', cantidad: 1 }
        ];

        await expectAsync(
            crearPedido(carrito, 'token-cliente')
        ).toBeRejectedWithError(
            'No se pudo conectar con Spring Boot'
        );
    });

});
