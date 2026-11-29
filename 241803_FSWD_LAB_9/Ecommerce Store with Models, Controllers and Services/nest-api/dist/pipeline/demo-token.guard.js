"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DemoTokenGuard = void 0;
const common_1 = require("@nestjs/common");
let DemoTokenGuard = class DemoTokenGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.header('x-lab-token') !== 'lab9-demo') {
            throw new common_1.UnauthorizedException('Send the demo token in the X-Lab-Token header.');
        }
        return true;
    }
};
exports.DemoTokenGuard = DemoTokenGuard;
exports.DemoTokenGuard = DemoTokenGuard = __decorate([
    (0, common_1.Injectable)()
], DemoTokenGuard);
//# sourceMappingURL=demo-token.guard.js.map