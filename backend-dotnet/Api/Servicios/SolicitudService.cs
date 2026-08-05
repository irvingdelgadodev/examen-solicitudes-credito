using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Api.Dtos;
using Api.Excepciones;
using Api.Modelos;
using Api.Repositorios;

namespace Api.Servicios
{
    public class SolicitudService : ISolicitudService
    {
        private readonly ISolicitudRepositorio _repositorio;

        public SolicitudService(ISolicitudRepositorio repositorio)
        {
            _repositorio = repositorio;
        }

        public async Task<string> CrearSolicitudAsync(SolicitudCreacionDto dto)
        {
            ValidarCantidadSolicitantes(dto.TipoSolicitud, dto.Solicitantes?.Count ?? 0);
            ValidarDatosCredito(dto.DatosCredito);

            var solicitantes = new List<Solicitante>();
            var contador = 1;
            foreach (var solicitanteDto in dto.Solicitantes)
            {
                var idSolicitante = string.IsNullOrWhiteSpace(solicitanteDto.IdSolicitante)
                    ? $"S{contador}"
                    : solicitanteDto.IdSolicitante;

                solicitantes.Add(new Solicitante
                {
                    IdSolicitante = idSolicitante,
                    NombreCompleto = solicitanteDto.NombreCompleto,
                    Rfc = solicitanteDto.Rfc,
                    Curp = solicitanteDto.Curp,
                    IngresoMensual = solicitanteDto.IngresoMensual,
                    Domicilio = solicitanteDto.Domicilio
                });

                contador++;
            }

            var ahora = DateTime.UtcNow;
            var entidad = new Solicitud
            {
                TipoSolicitud = dto.TipoSolicitud,
                Estado = EstadoSolicitud.NUEVA,
                DatosCredito = MapearDatosCredito(dto.DatosCredito),
                Solicitantes = solicitantes,
                Auditoria = new Auditoria
                {
                    CreadoEn = ahora,
                    CreadoPor = string.IsNullOrWhiteSpace(dto.CreadoPor) ? "sistema" : dto.CreadoPor,
                    ActualizadoEn = null,
                    ActualizadoPor = null
                }
            };

            await _repositorio.CrearAsync(entidad);
            return entidad.Id;
        }

        public async Task<SolicitudRespuestaDto> ObtenerPorIdAsync(string id)
        {
            var entidad = await _repositorio.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{id}'.");
            }

            return MapearRespuesta(entidad);
        }

        public async Task<List<SolicitudRespuestaDto>> ObtenerTodasAsync()
        {
            var entidades = await _repositorio.ObtenerTodasAsync();
            return entidades.Select(MapearRespuesta).ToList();
        }

        public async Task ActualizarSolicitudAsync(string id, SolicitudActualizacionDto dto)
        {
            var entidad = await _repositorio.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{id}'.");
            }

            if (dto.DatosCredito != null)
            {
                ValidarDatosCredito(dto.DatosCredito);
                entidad.DatosCredito = MapearDatosCredito(dto.DatosCredito);
            }

            if (dto.Estado.HasValue)
            {
                entidad.Estado = dto.Estado.Value;
            }

            entidad.Auditoria.ActualizadoEn = DateTime.UtcNow;
            entidad.Auditoria.ActualizadoPor = string.IsNullOrWhiteSpace(dto.ActualizadoPor)
                ? entidad.Auditoria.ActualizadoPor
                : dto.ActualizadoPor;

            var actualizado = await _repositorio.ReemplazarAsync(entidad);
            if (!actualizado)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{id}'.");
            }
        }

        public async Task ActualizarSolicitanteAsync(string idSolicitud, string idSolicitante, SolicitanteActualizacionDto dto)
        {
            var entidad = await _repositorio.ObtenerPorIdAsync(idSolicitud);
            if (entidad == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{idSolicitud}'.");
            }

            var solicitante = entidad.Solicitantes.FirstOrDefault(s => s.IdSolicitante == idSolicitante);
            if (solicitante == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró el solicitante con id '{idSolicitante}'.");
            }

            if (!string.IsNullOrWhiteSpace(dto.NombreCompleto))
            {
                solicitante.NombreCompleto = dto.NombreCompleto;
            }

            if (!string.IsNullOrWhiteSpace(dto.Rfc))
            {
                solicitante.Rfc = dto.Rfc;
            }

            if (!string.IsNullOrWhiteSpace(dto.Curp))
            {
                solicitante.Curp = dto.Curp;
            }

            if (dto.IngresoMensual.HasValue)
            {
                solicitante.IngresoMensual = dto.IngresoMensual.Value;
            }

            if (!string.IsNullOrWhiteSpace(dto.Domicilio))
            {
                solicitante.Domicilio = dto.Domicilio;
            }

            entidad.Auditoria.ActualizadoEn = DateTime.UtcNow;

            var actualizado = await _repositorio.ReemplazarAsync(entidad);
            if (!actualizado)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{idSolicitud}'.");
            }
        }

        public async Task<string> AgregarSolicitanteAsync(string idSolicitud, SolicitanteDto dto)
        {
            var entidad = await _repositorio.ObtenerPorIdAsync(idSolicitud);
            if (entidad == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{idSolicitud}'.");
            }

            var totalDespuesDeAgregar = entidad.Solicitantes.Count + 1;
            ValidarCantidadSolicitantes(entidad.TipoSolicitud, totalDespuesDeAgregar);

            var idSolicitante = string.IsNullOrWhiteSpace(dto.IdSolicitante)
                ? GenerarIdSolicitante(entidad.Solicitantes)
                : dto.IdSolicitante;

            entidad.Solicitantes.Add(new Solicitante
            {
                IdSolicitante = idSolicitante,
                NombreCompleto = dto.NombreCompleto,
                Rfc = dto.Rfc,
                Curp = dto.Curp,
                IngresoMensual = dto.IngresoMensual,
                Domicilio = dto.Domicilio
            });

            entidad.Auditoria.ActualizadoEn = DateTime.UtcNow;

            var actualizado = await _repositorio.ReemplazarAsync(entidad);
            if (!actualizado)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{idSolicitud}'.");
            }

            return idSolicitante;
        }

        public async Task EliminarSolicitudAsync(string id)
        {
            var eliminado = await _repositorio.EliminarAsync(id);
            if (!eliminado)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{id}'.");
            }
        }

        public async Task EliminarSolicitanteAsync(string idSolicitud, string idSolicitante)
        {
            var entidad = await _repositorio.ObtenerPorIdAsync(idSolicitud);
            if (entidad == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró la solicitud con id '{idSolicitud}'.");
            }

            var solicitante = entidad.Solicitantes.FirstOrDefault(s => s.IdSolicitante == idSolicitante);
            if (solicitante == null)
            {
                throw new RecursoNoEncontradoException($"No se encontró el solicitante con id '{idSolicitante}'.");
            }

            entidad.Solicitantes.Remove(solicitante);

            if (entidad.Solicitantes.Count == 0)
            {
                await _repositorio.EliminarAsync(idSolicitud);
                return;
            }

            entidad.Auditoria.ActualizadoEn = DateTime.UtcNow;
            await _repositorio.ReemplazarAsync(entidad);
        }

        private static void ValidarCantidadSolicitantes(TipoSolicitud tipoSolicitud, int cantidad)
        {
            if (tipoSolicitud == TipoSolicitud.INDIVIDUAL && cantidad != 1)
            {
                throw new ValidacionNegocioException("INDIVIDUAL requiere exactamente 1 solicitante.");
            }

            if (tipoSolicitud == TipoSolicitud.GRUPAL && (cantidad < 1 || cantidad > 3))
            {
                throw new ValidacionNegocioException("GRUPAL requiere entre 1 y 3 solicitantes.");
            }
        }

        private static void ValidarDatosCredito(DatosCreditoDto datosCredito)
        {
            var errores = new Dictionary<string, string[]>();

            if (datosCredito == null)
            {
                errores["datosCredito"] = new[] { "Los datos de crédito son obligatorios." };
                throw new ValidacionNegocioException("Los datos del crédito no son válidos.", errores);
            }

            if (datosCredito.Monto <= 0)
            {
                errores["monto"] = new[] { "El monto debe ser mayor que 0." };
            }

            if (datosCredito.PlazoMeses < 6 || datosCredito.PlazoMeses > 360)
            {
                errores["plazoMeses"] = new[] { "El plazo en meses debe estar entre 6 y 360." };
            }

            if (datosCredito.TasaAnual < 0 || datosCredito.TasaAnual > 200)
            {
                errores["tasaAnual"] = new[] { "La tasa anual debe estar entre 0 y 200." };
            }

            if (errores.Count > 0)
            {
                throw new ValidacionNegocioException("Los datos del crédito no son válidos.", errores);
            }
        }

        private static string GenerarIdSolicitante(IEnumerable<Solicitante> existentes)
        {
            var existentesLista = existentes.Select(s => s.IdSolicitante).ToList();
            var contador = 1;
            string candidato;
            do
            {
                candidato = $"S{contador}";
                contador++;
            } while (existentesLista.Contains(candidato));

            return candidato;
        }

        private static DatosCredito MapearDatosCredito(DatosCreditoDto dto)
        {
            return new DatosCredito
            {
                Monto = dto.Monto,
                PlazoMeses = dto.PlazoMeses,
                TasaAnual = dto.TasaAnual,
                Destino = dto.Destino,
                Moneda = dto.Moneda
            };
        }

        private static SolicitudRespuestaDto MapearRespuesta(Solicitud entidad)
        {
            return new SolicitudRespuestaDto
            {
                Id = entidad.Id,
                TipoSolicitud = entidad.TipoSolicitud,
                Estado = entidad.Estado,
                DatosCredito = entidad.DatosCredito == null ? null : new DatosCreditoDto
                {
                    Monto = entidad.DatosCredito.Monto,
                    PlazoMeses = entidad.DatosCredito.PlazoMeses,
                    TasaAnual = entidad.DatosCredito.TasaAnual,
                    Destino = entidad.DatosCredito.Destino,
                    Moneda = entidad.DatosCredito.Moneda
                },
                Solicitantes = entidad.Solicitantes.Select(s => new SolicitanteRespuestaDto
                {
                    IdSolicitante = s.IdSolicitante,
                    NombreCompleto = s.NombreCompleto,
                    Rfc = s.Rfc,
                    Curp = s.Curp,
                    IngresoMensual = s.IngresoMensual,
                    Domicilio = s.Domicilio
                }).ToList(),
                Auditoria = entidad.Auditoria == null ? null : new AuditoriaDto
                {
                    CreadoEn = entidad.Auditoria.CreadoEn,
                    CreadoPor = entidad.Auditoria.CreadoPor,
                    ActualizadoEn = entidad.Auditoria.ActualizadoEn,
                    ActualizadoPor = entidad.Auditoria.ActualizadoPor
                }
            };
        }
    }
}
