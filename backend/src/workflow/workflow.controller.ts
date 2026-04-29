import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { Workflow } from './workflow.entity';
import { WorkflowVersion } from './workflow-version.entity';
import { Node } from './node.entity';
import { Edge } from './edge.entity';

@Controller('workflows')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  // Workflows
  @Get(':workspaceId')
  async findAll(
    @Param('workspaceId') workspaceId: string,
  ): Promise<Workflow[]> {
    return this.workflowService.findAll(workspaceId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Workflow> {
    return this.workflowService.findOne(id);
  }

  @Post()
  async create(
    @Body()
    createDto: {
      workspaceId: string;
      name: string;
      description?: string;
    },
  ): Promise<Workflow> {
    const { workspaceId, name, description } = createDto;
    return this.workflowService.create(workspaceId, name, description);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body()
    updateDto: Partial<Workflow>,
  ): Promise<Workflow> {
    return this.workflowService.update(id, updateDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.workflowService.remove(id);
  }

  // Versions
  @Get(':workflowId/versions/latest')
  async getLatestVersion(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowVersion> {
    return this.workflowService.getLatestVersion(workflowId);
  }

  @Post(':workflowId/versions')
  async createVersion(
    @Param('workflowId') workflowId: string,
    @Body()
    createVersionDto: {
      definitionJson: Record<string, any>;
      createdBy: string;
    },
  ): Promise<WorkflowVersion> {
    const { definitionJson, createdBy } = createVersionDto;
    return this.workflowService.createVersion(
      workflowId,
      definitionJson,
      createdBy,
    );
  }

  // Nodes
  @Post(':workflowVersionId/nodes')
  async createNode(
    @Param('workflowVersionId') workflowVersionId: string,
    @Body()
    createNodeDto: {
      type: string;
      position_3d: { x: number; y: number; z: number };
      configuration?: Record<string, any>;
    },
  ): Promise<Node> {
    const { type, position_3d, configuration } = createNodeDto;
    return this.workflowService.createNode(
      workflowVersionId,
      type,
      position_3d,
      configuration,
    );
  }

  @Patch('nodes/:id')
  async updateNode(
    @Param('id') id: string,
    @Body()
    updateNodeDto: Partial<Node>,
  ): Promise<Node> {
    return this.workflowService.updateNode(id, updateNodeDto);
  }

  @Delete('nodes/:id')
  async removeNode(@Param('id') id: string): Promise<void> {
    return this.workflowService.removeNode(id);
  }

  // Edges
  @Post(':workflowVersionId/edges')
  async createEdge(
    @Param('workflowVersionId') workflowVersionId: string,
    @Body()
    createEdgeDto: {
      sourceNodeId: string;
      targetNodeId: string;
      label?: string;
    },
  ): Promise<Edge> {
    const { sourceNodeId, targetNodeId, label } = createEdgeDto;
    return this.workflowService.createEdge(
      workflowVersionId,
      sourceNodeId,
      targetNodeId,
      label,
    );
  }

  @Patch('edges/:id')
  async updateEdge(
    @Param('id') id: string,
    @Body()
    updateEdgeDto: Partial<Edge>,
  ): Promise<Edge> {
    return this.workflowService.updateEdge(id, updateEdgeDto);
  }

  @Delete('edges/:id')
  async removeEdge(@Param('id') id: string): Promise<void> {
    return this.workflowService.removeEdge(id);
  }
}