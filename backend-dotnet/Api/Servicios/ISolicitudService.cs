using System.Collections.Generic;
using System.Threading.Tasks;
using Api.Dtos;

namespace Api.Servicios
{
    public interface ISolicitudService
    {
        Task<string> CrearSolicitudAsync(SolicitudCreacionDto dto);
        Task<SolicitudRespuestaDto> ObtenerPorIdAsync(string id);
        Task<List<SolicitudRespuestaDto>> ObtenerTodasAsync();
        Task ActualizarSolicitudAsync(string id, SolicitudActualizacionDto dto);
        Task ActualizarSolicitanteAsync(string idSolicitud, string idSolicitante, SolicitanteActualizacionDto dto);
        Task<string> AgregarSolicitanteAsync(string idSolicitud, SolicitanteDto dto);
        Task EliminarSolicitudAsync(string id);
        Task EliminarSolicitanteAsync(string idSolicitud, string idSolicitante);
    }
}
