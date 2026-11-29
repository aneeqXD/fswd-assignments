"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const path_1 = require("path");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const api_exception_filter_1 = require("./pipeline/api-exception.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.useStaticAssets((0, path_1.join)(__dirname, '../..'));
    app.enableCors({ origin: true });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalFilters(new api_exception_filter_1.ApiExceptionFilter());
    await app.listen(process.env.PORT || 3000);
    console.log(`GadgetHub Lab 9 API is running at http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();
//# sourceMappingURL=main.js.map