using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using Api.Excepciones;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace Api.Middleware
{
    public class ManejadorErroresMiddleware
    {
        private readonly RequestDelegate _siguiente;
        private readonly ILogger<ManejadorErroresMiddleware> _logger;

        private static readonly JsonSerializerOptions OpcionesJson = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        public ManejadorErroresMiddleware(RequestDelegate siguiente, ILogger<ManejadorErroresMiddleware> logger)
        {
            _siguiente = siguiente;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext contexto)
        {
            try
            {
                await _siguiente(contexto);
            }
            catch (ValidacionNegocioException ex)
            {
                _logger.LogWarning(ex, "Error de validación de negocio.");
                await EscribirRespuestaAsync(contexto, StatusCodes.Status400BadRequest, ex.Message, ex.Errores);
            }
            catch (RecursoNoEncontradoException ex)
            {
                _logger.LogWarning(ex, "Recurso no encontrado.");
                await EscribirRespuestaAsync(contexto, StatusCodes.Status404NotFound, ex.Message, null);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error interno no controlado.");
                await EscribirRespuestaAsync(contexto, StatusCodes.Status500InternalServerError, "Ocurrió un error interno en el servidor.", null);
            }
        }

        private static async Task EscribirRespuestaAsync(HttpContext contexto, int codigoEstado, string mensaje, IDictionary<string, string[]> errores)
        {
            contexto.Response.ContentType = "application/problem+json";
            contexto.Response.StatusCode = codigoEstado;

            object cuerpo;
            if (errores != null)
            {
                cuerpo = new ValidationProblemDetails(errores)
                {
                    Status = codigoEstado,
                    Title = mensaje,
                    Type = $"https://httpstatuses.com/{codigoEstado}"
                };
            }
            else
            {
                cuerpo = new ProblemDetails
                {
                    Status = codigoEstado,
                    Title = mensaje,
                    Type = $"https://httpstatuses.com/{codigoEstado}"
                };
            }

            var json = JsonSerializer.Serialize(cuerpo, cuerpo.GetType(), OpcionesJson);
            await contexto.Response.WriteAsync(json);
        }
    }
}
