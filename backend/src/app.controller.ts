import { Controller, Get, UnauthorizedException } from "@nestjs/common";
import { access } from "node:fs";

@Controller("health")
export class AppController {
  @Get()
  getHealth() {
    return { status: "ok" };
  }
}
