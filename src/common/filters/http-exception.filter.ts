import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private getPrismaMessage(exception: Prisma.PrismaClientKnownRequestError): string {
    switch (exception.code) {
      case 'P2002':
        return 'Duplicate value (unique constraint)';
      case 'P2003':
        return 'Boglangan malumot topilmadi (foreign key)';
      case 'P2025':
        return 'Malumot topilmadi';
      case 'P2007':
        return 'Noto\'g\'ri enum qiymat yuborildi';
      default:
        return 'Database request xatoligi';
    }
  }

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const resBody: any = exception.getResponse();

      let message: any;
      if (typeof resBody === 'string') {
        message = resBody;
      } else if (resBody && typeof resBody === 'object') {
        message = resBody.message;
        if (Array.isArray(message)) {
          message = message.filter((m) => typeof m === 'string' && m.trim()).join(', ');
        }
        if (!message || (typeof message === 'string' && !message.trim())) {
          message = resBody.error ?? exception.message;
        }
      } else {
        message = exception?.message ?? (exception as any)?.cause?.message;
      }

      if (!message) {
        message = exception.getStatus() >= 500 ? 'Internal server error' : 'Bad request';
      }

      const payload: any = {
        statusCode: exception.getStatus(),
        message,
      };

      if (resBody && typeof resBody === 'object') {
        const details = resBody.details ?? resBody.errors;
        if (details) payload.details = details;
        if (!payload.details && message === 'Bad request' && resBody.error) {
          payload.details = resBody.error;
        }
      }

      response.status(exception.getStatus()).json(payload);
      return;
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        message: this.getPrismaMessage(exception),
      });
      return;
    }

    const message =
      exception?.message ??
      (exception as any)?.cause?.message ??
      'Request failed';

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      message,
    });
  }
}
