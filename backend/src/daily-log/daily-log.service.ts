import { Injectable } from '@nestjs/common';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { UpdateDailyLogDto } from './dto/update-daily-log.dto';
import { PrismaService } from '../prisma/prisma.service';
import { DailyLog } from '@prisma/client';

@Injectable()
export class DailyLogService {
  constructor(private prisma: PrismaService) {}

  create(createDailyLogDto: CreateDailyLogDto): Promise<DailyLog> {
    return this.prisma.dailyLog.create({
      data: createDailyLogDto,
    });
  }

  findAll(): Promise<DailyLog[]> {
    return this.prisma.dailyLog.findMany();
  }

  findOne(id: number): Promise<DailyLog | null> {
    return this.prisma.dailyLog.findUnique({
      where: { id },
    });
  }

  async update(id: number, updateDailyLogDto: any) { // ou UpdateDailyLogDto si tu l'as typé
    return this.prisma.dailyLog.update({
      where: { id },
      data: {
        report: updateDailyLogDto.report,
        rate: updateDailyLogDto.rate,
      },
    });
  }

  remove(id: number): Promise<DailyLog> {
    return this.prisma.dailyLog.delete({
      where: { id },
    });
  }
}