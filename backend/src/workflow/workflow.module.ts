import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowController } from './workflow.controller';
import { WorkflowService } from './workflow.service';
import { Workflow } from './workflow.entity';
import { WorkflowVersion } from './workflow-version.entity';
import { Node } from './node.entity';
import { Edge } from './edge.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Workflow, WorkflowVersion, Node, Edge])],
  controllers: [WorkflowController],
  providers: [WorkflowService],
})
export class WorkflowModule {}