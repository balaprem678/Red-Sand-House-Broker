"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const prisma_1 = __importDefault(require("./utils/prisma"));
const PORT = process.env.PORT || 5000;
async function main() {
    try {
        await prisma_1.default.$connect();
        console.log('Connected to Database');
        app_1.default.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
            console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
        });
    }
    catch (error) {
        console.error('Failed to start server', error);
        await prisma_1.default.$disconnect();
        process.exit(1);
    }
}
main();
