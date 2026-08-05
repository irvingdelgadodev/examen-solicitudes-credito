using System.Collections.Generic;
using Api.Modelos;

namespace Api.Dtos
{
    public class SolicitudRespuestaDto
    {
        public string Id { get; set; }
        public TipoSolicitud TipoSolicitud { get; set; }
        public EstadoSolicitud Estado { get; set; }
        public DatosCreditoDto DatosCredito { get; set; }
        public List<SolicitanteRespuestaDto> Solicitantes { get; set; }
        public AuditoriaDto Auditoria { get; set; }
    }
}
