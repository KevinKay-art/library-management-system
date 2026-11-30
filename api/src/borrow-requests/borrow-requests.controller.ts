
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  // CREATE a borrowing request
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() data: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(req.user.userId, data);
  }

  // FIND my borrowing requests
  @Get('my-requests')
  findMyRequests(@Req() req: AuthenticatedRequest) {
    return this.borrowRequestsService.findMyRequests(req.user.userId);
  }

  // FIND all borrowing requests (librarian only)
  @Get()
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  // FIND one borrowing request
  @Get(':id')
 findOne(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: AuthenticatedRequest,
) {
  return this.borrowRequestsService.findOne(
    id,
    req.user.userId,
    req.user.role === 'LIBRARIAN',
  );
}
  // APPROVE a request (librarian only)
  @Patch(':id/approve')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.borrowRequestsService.approve(id);
  }

  // REJECT a request (librarian only)
  @Patch(':id/reject')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.borrowRequestsService.reject(id);
  }

  // RETURN borrowed books
  @Patch(':id/return')
  returnBooks(@Param('id', ParseIntPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.borrowRequestsService.returnBooks(
      id,
      req.user.userId,
      req.user.role === 'LIBRARIAN',
    );
  }
  // UPDATE borrowing request status (librarian only)
@Patch(':id/status')
@UseGuards(RolesGuard)
@Roles('LIBRARIAN')
updateStatus(
  @Param('id', ParseIntPipe) id: number,
  @Body() data: UpdateBorrowRequestStatusDto,
) {
  return this.borrowRequestsService.updateStatus(id, data.status);
}
}
