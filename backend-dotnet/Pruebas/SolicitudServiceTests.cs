using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Api.Dtos;
using Api.Excepciones;
using Api.Modelos;
using Api.Repositorios;
using Api.Servicios;
using Moq;
using Xunit;

namespace Pruebas
{
    public class SolicitudServiceTests
    {
        private static SolicitudCreacionDto CrearDtoValido(TipoSolicitud tipo, int cantidadSolicitantes)
        {
            var solicitantes = new List<SolicitanteDto>();
            for (var i = 1; i <= cantidadSolicitantes; i++)
            {
                solicitantes.Add(new SolicitanteDto
                {
                    NombreCompleto = $"Solicitante {i}",
                    Rfc = $"RFC{i}",
                    Curp = $"CURP{i}",
                    IngresoMensual = 10000,
                    Domicilio = "Calle Falsa 123"
                });
            }

            return new SolicitudCreacionDto
            {
                TipoSolicitud = tipo,
                DatosCredito = new DatosCreditoDto
                {
                    Monto = 50000,
                    PlazoMeses = 12,
                    TasaAnual = 15,
                    Destino = "Capital de trabajo",
                    Moneda = "MXN"
                },
                Solicitantes = solicitantes
            };
        }

        [Fact]
        public async Task CrearSolicitudAsync_GrupalConTresSolicitantes_CreaCorrectamente()
        {
            var repositorioMock = new Mock<ISolicitudRepositorio>();
            Solicitud solicitudGuardada = null;
            repositorioMock
                .Setup(r => r.CrearAsync(It.IsAny<Solicitud>()))
                .Callback<Solicitud>(s =>
                {
                    s.Id = "64b000000000000000000001";
                    solicitudGuardada = s;
                })
                .Returns(Task.CompletedTask);

            var servicio = new SolicitudService(repositorioMock.Object);
            var dto = CrearDtoValido(TipoSolicitud.GRUPAL, 3);

            var id = await servicio.CrearSolicitudAsync(dto);

            Assert.Equal("64b000000000000000000001", id);
            Assert.NotNull(solicitudGuardada);
            Assert.Equal(3, solicitudGuardada.Solicitantes.Count);
            Assert.Equal(EstadoSolicitud.NUEVA, solicitudGuardada.Estado);
            repositorioMock.Verify(r => r.CrearAsync(It.IsAny<Solicitud>()), Times.Once);
        }

        [Fact]
        public async Task CrearSolicitudAsync_IndividualConDosSolicitantes_LanzaExcepcion()
        {
            var repositorioMock = new Mock<ISolicitudRepositorio>();
            var servicio = new SolicitudService(repositorioMock.Object);
            var dto = CrearDtoValido(TipoSolicitud.INDIVIDUAL, 2);

            var excepcion = await Assert.ThrowsAsync<ValidacionNegocioException>(
                () => servicio.CrearSolicitudAsync(dto));

            Assert.Equal("INDIVIDUAL requiere exactamente 1 solicitante.", excepcion.Message);
            repositorioMock.Verify(r => r.CrearAsync(It.IsAny<Solicitud>()), Times.Never);
        }

        [Fact]
        public async Task CrearSolicitudAsync_GrupalConCuatroSolicitantes_LanzaExcepcion()
        {
            var repositorioMock = new Mock<ISolicitudRepositorio>();
            var servicio = new SolicitudService(repositorioMock.Object);
            var dto = CrearDtoValido(TipoSolicitud.GRUPAL, 4);

            var excepcion = await Assert.ThrowsAsync<ValidacionNegocioException>(
                () => servicio.CrearSolicitudAsync(dto));

            Assert.Equal("GRUPAL requiere entre 1 y 3 solicitantes.", excepcion.Message);
            repositorioMock.Verify(r => r.CrearAsync(It.IsAny<Solicitud>()), Times.Never);
        }

        [Fact]
        public async Task EliminarSolicitanteAsync_UltimoSolicitante_BorraSolicitudCompleta()
        {
            var solicitud = new Solicitud
            {
                Id = "64b000000000000000000002",
                TipoSolicitud = TipoSolicitud.INDIVIDUAL,
                Estado = EstadoSolicitud.NUEVA,
                DatosCredito = new DatosCredito { Monto = 1000, PlazoMeses = 12, TasaAnual = 10, Destino = "x", Moneda = "MXN" },
                Solicitantes = new List<Solicitante>
                {
                    new Solicitante { IdSolicitante = "S1", NombreCompleto = "Juan Pérez" }
                },
                Auditoria = new Auditoria { CreadoEn = DateTime.UtcNow, CreadoPor = "sistema" }
            };

            var repositorioMock = new Mock<ISolicitudRepositorio>();
            repositorioMock
                .Setup(r => r.ObtenerPorIdAsync(solicitud.Id))
                .ReturnsAsync(solicitud);
            repositorioMock
                .Setup(r => r.EliminarAsync(solicitud.Id))
                .ReturnsAsync(true);

            var servicio = new SolicitudService(repositorioMock.Object);

            await servicio.EliminarSolicitanteAsync(solicitud.Id, "S1");

            repositorioMock.Verify(r => r.EliminarAsync(solicitud.Id), Times.Once);
            repositorioMock.Verify(r => r.ReemplazarAsync(It.IsAny<Solicitud>()), Times.Never);
        }

        [Fact]
        public async Task ObtenerPorIdAsync_IdInexistente_LanzaRecursoNoEncontrado()
        {
            var repositorioMock = new Mock<ISolicitudRepositorio>();
            repositorioMock
                .Setup(r => r.ObtenerPorIdAsync(It.IsAny<string>()))
                .ReturnsAsync((Solicitud)null);

            var servicio = new SolicitudService(repositorioMock.Object);

            await Assert.ThrowsAsync<RecursoNoEncontradoException>(
                () => servicio.ObtenerPorIdAsync("id-inexistente"));
        }
    }
}
