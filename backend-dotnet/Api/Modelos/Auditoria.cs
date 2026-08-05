using System;

namespace Api.Modelos
{
    public class Auditoria
    {
        public DateTime CreadoEn { get; set; }
        public string CreadoPor { get; set; }
        public DateTime? ActualizadoEn { get; set; }
        public string ActualizadoPor { get; set; }
    }
}
