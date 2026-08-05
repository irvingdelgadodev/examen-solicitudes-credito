using System.Collections.Generic;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Api.Modelos
{
    public class Solicitud
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; }

        [BsonRepresentation(BsonType.String)]
        public TipoSolicitud TipoSolicitud { get; set; }

        [BsonRepresentation(BsonType.String)]
        public EstadoSolicitud Estado { get; set; } = EstadoSolicitud.NUEVA;

        public DatosCredito DatosCredito { get; set; }

        public List<Solicitante> Solicitantes { get; set; } = new List<Solicitante>();

        public Auditoria Auditoria { get; set; }
    }
}
