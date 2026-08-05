using System;

namespace Api.Dtos
{
    public class AuditoriaDto
    {
        public DateTime CreadoEn { get; set; }
        public string CreadoPor { get; set; }
        public DateTime? ActualizadoEn { get; set; }
        public string ActualizadoPor { get; set; }
    }
}
