using System;
using System.Collections.Generic;

namespace Api.Excepciones
{
    public class ValidacionNegocioException : Exception
    {
        public IDictionary<string, string[]> Errores { get; }

        public ValidacionNegocioException(string mensaje) : base(mensaje)
        {
            Errores = new Dictionary<string, string[]>
            {
                { "general", new[] { mensaje } }
            };
        }

        public ValidacionNegocioException(string mensaje, IDictionary<string, string[]> errores) : base(mensaje)
        {
            Errores = errores;
        }
    }
}
