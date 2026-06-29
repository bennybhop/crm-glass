import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './schemas/employee.schema';
import { CreateEmployeeDto } from '../campaigns/dto/campaign.dto';

@Injectable()
export class EmployeesService {
  constructor(@InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>) {}

  async findAll() {
    const data = await this.employeeModel.find().populate('branch').sort({ name: 1 });
    return { success: true, data };
  }

  async create(dto: CreateEmployeeDto) {
    const data = await this.employeeModel.create({ ...dto, services: [] });
    return { success: true, data };
  }

  async update(id: string, dto: Partial<CreateEmployeeDto>) {
    const data = await this.employeeModel.findByIdAndUpdate(id, dto, { new: true });
    if (!data) throw new NotFoundException('Employee not found');
    return { success: true, data };
  }

  async remove(id: string) {
    const data = await this.employeeModel.findByIdAndDelete(id);
    if (!data) throw new NotFoundException('Employee not found');
    return { success: true, message: 'Employee deleted' };
  }
}
