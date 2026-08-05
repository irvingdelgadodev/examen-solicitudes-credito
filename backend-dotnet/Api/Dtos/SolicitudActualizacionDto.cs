using Api.Modelos;

namespace Api.Dtos
{
    public class SolicitudActualizacionDto
    {
        public DatosCreditoDto DatosCredito { get; set; }
        public EstadoSolicitud? Estado { get; set; }
        public string ActualizadoPor { get; set; }
    }
}
