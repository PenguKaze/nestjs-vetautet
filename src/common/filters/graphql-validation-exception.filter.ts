import { Catch, ArgumentsHost, BadRequestException } from '@nestjs/common';
import { GqlExceptionFilter, GqlArgumentsHost } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

@Catch(BadRequestException)
export class GraphQLValidationExceptionFilter implements GqlExceptionFilter {
    catch(exception: BadRequestException, host: ArgumentsHost): GraphQLError {
        const gqlHost = GqlArgumentsHost.create(host);

        const response = exception.getResponse() as any;
        const message = Array.isArray(response.message)
            ? response.message
            : [response.message || 'Validation failed'];

        return new GraphQLError('Validation Error', {
            extensions: {
                code: 'VALIDATION_ERROR',
                details: message,
                originalError: {
                    message: exception.message,
                    statusCode: exception.getStatus(),
                }
            },
        });
    }
}