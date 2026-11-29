using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MediCare.Data.Context;
using MediCare.Data.Models;
using MediCare.Data.UnitOfWork;
using MediCare.Services.DTOs.Specializations;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/specializations")]
[Route("api/specialties")]
[Route("api/admin/specializations")]
[Route("api/admin/specialties")]
public class SpecializationsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ApplicationDbContext _context;

    public SpecializationsController(IUnitOfWork unitOfWork, ApplicationDbContext context)
    {
        _unitOfWork = unitOfWork;
        _context = context;
    }

    // 1. GET: api/specializations or api/specialties
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var specializations = await _unitOfWork.Specializations.GetAllAsync();
        return Ok(specializations);
    }

    // 2. GET: api/specializations/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var spec = await _unitOfWork.Specializations.GetByIdAsync(id);
        if (spec == null)
        {
            return NotFound(new { message = "Specialization not found." });
        }

        return Ok(spec);
    }

    // 3. POST: api/specializations or api/specialties
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SpecializationInputDto dto)
    {
        var name = !string.IsNullOrWhiteSpace(dto.Name) ? dto.Name.Trim() : dto.NameEn?.Trim();
        var nameAr = !string.IsNullOrWhiteSpace(dto.NameAr) ? dto.NameAr.Trim() : name;

        if (string.IsNullOrWhiteSpace(name))
        {
            return BadRequest(new { message = "Specialization name is required." });
        }

        var lowerName = name.ToLower();
        bool exists = await _unitOfWork.Specializations.AnyAsync(s => 
            s.Name.ToLower() == lowerName || (!string.IsNullOrWhiteSpace(nameAr) && s.NameAr == nameAr));

        if (exists)
        {
            return Conflict(new { message = "Specialization already exists in English or Arabic." });
        }

        var model = new Specialization
        {
            Name = name,
            NameAr = nameAr ?? name
        };

        await _unitOfWork.Specializations.AddAsync(model);
        await _unitOfWork.SaveAsync();

        return Ok(new
        {
            message = "Specialization created successfully.",
            data = model,
            id = model.Id,
            name = model.Name,
            nameAr = model.NameAr
        });
    }

    // 4. PUT: api/specializations/{id} or api/specialties/{id}
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] SpecializationInputDto dto)
    {
        var existingSpec = await _unitOfWork.Specializations.GetByIdAsync(id);
        if (existingSpec == null)
        {
            return NotFound(new { message = "Specialization not found." });
        }

        var name = !string.IsNullOrWhiteSpace(dto.Name) ? dto.Name.Trim() : dto.NameEn?.Trim();
        var nameAr = !string.IsNullOrWhiteSpace(dto.NameAr) ? dto.NameAr.Trim() : name;

        if (string.IsNullOrWhiteSpace(name))
        {
            return BadRequest(new { message = "Specialization name is required." });
        }

        var lowerName = name.ToLower();
        bool duplicate = await _unitOfWork.Specializations.AnyAsync(s =>
            s.Id != id && (s.Name.ToLower() == lowerName || (!string.IsNullOrWhiteSpace(nameAr) && s.NameAr == nameAr)));

        if (duplicate)
        {
            return Conflict(new { message = "Another specialization with this name already exists." });
        }

        existingSpec.Name = name;
        existingSpec.NameAr = nameAr ?? name;

        _unitOfWork.Specializations.Update(existingSpec);
        await _unitOfWork.SaveAsync();

        return Ok(new
        {
            message = "Specialization updated successfully.",
            data = existingSpec,
            id = existingSpec.Id,
            name = existingSpec.Name,
            nameAr = existingSpec.NameAr
        });
    }

    // 5. DELETE: api/specializations/{id} or api/specialties/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var spec = await _unitOfWork.Specializations.GetByIdAsync(id);
        if (spec == null)
        {
            return NotFound(new { message = "Specialization not found." });
        }

        bool inUse = await _context.DoctorProfiles.AnyAsync(d => 
            d.Specialization.ToLower() == spec.Name.ToLower());

        if (inUse)
        {
            return BadRequest(new { message = $"Cannot remove: doctors are currently assigned to '{spec.Name}'. Reassign them first." });
        }

        _unitOfWork.Specializations.Delete(spec);
        await _unitOfWork.SaveAsync();

        return Ok(new { message = "Specialization deleted successfully." });
    }
}
