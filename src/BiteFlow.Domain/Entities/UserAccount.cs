using CimolArul.Domain.Common;
using CimolArul.Domain.Enums;

namespace CimolArul.Domain.Entities;

/// <summary>
/// FR-01: Akun internal untuk Karyawan dan Owner (disiapkan sebagai data awal).
/// </summary>
public class UserAccount : AggregateRoot
{
    public string Username { get; private set; } = null!;
    public string PasswordHash { get; private set; } = null!;
    public string FullName { get; private set; } = null!;
    public UserRole Role { get; private set; }

    private UserAccount() { } // For ORM materialization

    public UserAccount(string username, string passwordHash, string fullName, UserRole role)
    {
        if (string.IsNullOrWhiteSpace(username))
            throw new DomainException("Username wajib diisi.");
        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new DomainException("Password wajib diisi.");
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("Nama lengkap wajib diisi.");

        Username = username.Trim().ToLowerInvariant();
        PasswordHash = passwordHash;
        FullName = fullName.Trim();
        Role = role;
    }
}
