import { Body, Controller, HttpStatus, Post, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { GenerateSeoDto } from './dto/generate-seo.dto';
import {
  EmptyFlowiseResponseError,
  FlowiseConfigurationError,
  FlowiseRequestError,
  FlowiseTimeoutError,
  InvalidFlowiseJsonError,
} from './errors';
import { FlowiseService } from './flowise.service';

@ApiTags('seo')
@Controller('api')
export class SeoController {
  constructor(private readonly flowiseService: FlowiseService) {}

  @Post('generate-seo')
  @ApiOperation({ summary: 'Generate SEO fields for a product card' })
  @ApiBody({ type: GenerateSeoDto })
  @ApiProduces('text/event-stream')
  @ApiResponse({
    status: 200,
    description: 'SSE stream with start, optional chunk, and done/error events.',
    content: {
      'text/event-stream': {
        example:
          'event: done\ndata: {"title":"...","meta_description":"...","h1":"...","description":"...","bullets":["..."]}\n\n',
      },
    },
  })
  async generateSeo(@Body() dto: GenerateSeoDto, @Res() response: Response): Promise<void> {
    this.prepareStream(response);
    this.writeEvent(response, 'start', { ok: true });

    try {
      const result = await this.flowiseService.generateSeo(dto, (token) => {
        this.writeEvent(response, 'chunk', { text: token });
      });

      this.writeEvent(response, 'done', result);
    } catch (error) {
      this.writeEvent(response, 'error', this.toClientError(error));
    } finally {
      response.end();
    }
  }

  private prepareStream(response: Response): void {
    response.status(HttpStatus.OK);
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders?.();
  }

  private writeEvent(response: Response, event: string, data: unknown): void {
    if (response.writableEnded) {
      return;
    }

    response.write(`event: ${event}\n`);
    response.write(`data: ${JSON.stringify(data)}\n\n`);
  }

  private toClientError(error: unknown): { code: string; status: number; message: string } {
    if (error instanceof FlowiseTimeoutError) {
      return {
        code: 'FLOWISE_TIMEOUT',
        status: HttpStatus.GATEWAY_TIMEOUT,
        message: 'Flowise did not answer in time',
      };
    }

    if (error instanceof EmptyFlowiseResponseError) {
      return {
        code: 'EMPTY_LLM_RESPONSE',
        status: HttpStatus.BAD_GATEWAY,
        message: 'LLM returned an empty response',
      };
    }

    if (error instanceof InvalidFlowiseJsonError) {
      return {
        code: 'INVALID_LLM_JSON',
        status: HttpStatus.BAD_GATEWAY,
        message: 'LLM returned JSON that does not match the expected contract',
      };
    }

    if (error instanceof FlowiseConfigurationError) {
      return {
        code: 'FLOWISE_NOT_CONFIGURED',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Flowise chatflow is not configured',
      };
    }

    if (error instanceof FlowiseRequestError) {
      return {
        code: 'FLOWISE_REQUEST_FAILED',
        status: HttpStatus.BAD_GATEWAY,
        message: 'Flowise request failed',
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Unexpected generation error',
    };
  }
}
