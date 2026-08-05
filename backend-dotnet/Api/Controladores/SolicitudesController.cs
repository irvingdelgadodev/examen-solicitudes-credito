using System.Threading.Tasks;
using Api.Dtos;
using Api.Servicios;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores
{
    [ApiController]
    [Route("api/[controller]")]
    public class SolicitudesController : ControllerBase
    {
        private readonly ISolicitudService _servicio;

        public SolicitudesController(ISolicitudService servicio)
        {
            _servicio = servicio;
        }

        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> Crear([FromBody] SolicitudCreacionDto dto)
        {
            var id = await _servicio.CrearSolicitudAsync(dto);
            return CreatedAtAction(nameof(ObtenerPorId), new { id }, new { id });
        }

        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> ObtenerPorId(string id)
        {
            var resultado = await _servicio.ObtenerPorIdAsync(id);
            return Ok(resultado);
        }

        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<IActionResult> ObtenerTodas()
        {
            var resultado = await _servicio.ObtenerTodasAsync();
            return Ok(resultado);
        }

        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Actualizar(string id, [FromBody] SolicitudActualizacionDto dto)
        {
            await _servicio.ActualizarSolicitudAsync(id, dto);
            return NoContent();
        }

        [HttpPatch("{id}/solicitantes/{idSolicitante}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> ActualizarSolicitante(string id, string idSolicitante, [FromBody] SolicitanteActualizacionDto dto)
        {
            await _servicio.ActualizarSolicitanteAsync(id, idSolicitante, dto);
            return NoContent();
        }

        [HttpPost("{id}/solicitantes")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> AgregarSolicitante(string id, [FromBody] SolicitanteDto dto)
        {
            var idSolicitante = await _servicio.AgregarSolicitanteAsync(id, dto);
            return StatusCode(StatusCodes.Status201Created, new { idSolicitante });
        }

        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Eliminar(string id)
        {
            await _servicio.EliminarSolicitudAsync(id);
            return NoContent();
        }

        [HttpDelete("{id}/solicitantes/{idSolicitante}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> EliminarSolicitante(string id, string idSolicitante)
        {
            await _servicio.EliminarSolicitanteAsync(id, idSolicitante);
            return NoContent();
        }
    }
}
