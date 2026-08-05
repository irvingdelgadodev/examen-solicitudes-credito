using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Api.Modelos;

namespace Api.Dtos
{
    public class SolicitudCreacionDto
    {
        [Required(ErrorMessage = "El tipo de solicitud es obligatorio.")]
        public TipoSolicitud TipoSolicitud { get; set; }

        [Required(ErrorMessage = "Los datos del crédito son obligatorios.")]
        public DatosCreditoDto DatosCredito { get; set; }

        [Required(ErrorMessage = "Debe incluir al menos un solicitante.")]
        [MinLength(1, ErrorMessage = "Debe incluir al menos un solicitante.")]
        public List<SolicitanteDto> Solicitantes { get; set; }

        public string CreadoPor { get; set; }
    }
}
