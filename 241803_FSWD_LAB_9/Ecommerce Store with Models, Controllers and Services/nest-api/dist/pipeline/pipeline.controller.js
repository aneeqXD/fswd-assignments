"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PipelineController = void 0;
const common_1 = require("@nestjs/common");
const demo_request_dto_1 = require("./demo-request.dto");
const demo_token_guard_1 = require("./demo-token.guard");
const pipeline_service_1 = require("./pipeline.service");
const response_timing_interceptor_1 = require("./response-timing.interceptor");
let PipelineController = class PipelineController {
    constructor(pipelineService) {
        this.pipelineService = pipelineService;
    }
    health(request) {
        return { status: 'ok', project: 'GadgetHub Lab 9', requestId: request.requestId };
    }
    demonstrate(input, request) {
        return this.pipelineService.process(input, request.requestId || 'unknown');
    }
};
exports.PipelineController = PipelineController;
__decorate([
    (0, common_1.Get)('health'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PipelineController.prototype, "health", null);
__decorate([
    (0, common_1.Post)('demo'),
    (0, common_1.UseGuards)(demo_token_guard_1.DemoTokenGuard),
    (0, common_1.UseInterceptors)(response_timing_interceptor_1.ResponseTimingInterceptor),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [demo_request_dto_1.DemoRequestDto, Object]),
    __metadata("design:returntype", void 0)
], PipelineController.prototype, "demonstrate", null);
exports.PipelineController = PipelineController = __decorate([
    (0, common_1.Controller)('pipeline'),
    __metadata("design:paramtypes", [pipeline_service_1.PipelineService])
], PipelineController);
//# sourceMappingURL=pipeline.controller.js.map