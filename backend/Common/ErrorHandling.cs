// ErrorHandling.cs - Custom errors + one global handler that turns them into JSON: { "message": "..." }.
// Services just throw (e.g. throw new BusinessRuleException("Already applied.")) and the API answers cleanly.
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace backend.Common;

// Base error with an HTTP status code
public class AppException(int statusCode, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}

public class NotFoundException(string message) : AppException(StatusCodes.Status404NotFound, message);
public class ForbiddenException(string message) : AppException(StatusCodes.Status403Forbidden, message);
public class BusinessRuleException(string message) : AppException(StatusCodes.Status400BadRequest, message);
public class ConflictException(string message) : AppException(StatusCodes.Status409Conflict, message);

// Registered in Program.cs. Catches every unhandled exception.
public class AppExceptionHandler(ILogger<AppExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        var (status, message) = exception switch
        {
            AppException app => (app.StatusCode, app.Message),

            // Database safety nets (e.g. two duplicate applications at the same moment - BR-1)
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } }
                => (StatusCodes.Status409Conflict, "This record already exists."),
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.CheckViolation } }
                => (StatusCodes.Status400BadRequest, "The data breaks a database rule."),

            // Anything else: hide details from the user, log them for us
            _ => (StatusCodes.Status500InternalServerError, "Something went wrong. Please try again.")
        };

        if (status == StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "Unhandled error");

        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new { message }, cancellationToken);
        return true;
    }
}