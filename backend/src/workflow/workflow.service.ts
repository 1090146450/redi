import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workflow } from './workflow.entity';
import { WorkflowVersion } from './workflow-version.entity';
import { Node } from './node.entity';
import { Edge } from './edge.entity';

@Injectable()
export class WorkflowService {
  constructor(
    @InjectRepository(Workflow)
    private workflowRepo: Repository<Workflow>,
    @InjectRepository(WorkflowVersion)
    private workflowVersionRepo: Repository<WorkflowVersion>,
    @InjectRepository(Node)
    private nodeRepo: Repository<Node>,
    @InjectRepository(Edge)
    private edgeRepo: Repository<Edge>,
  ) {}

  // Workflow CRUD
  async findAll(workspaceId: string): Promise<Workflow[]> {
    return this.workflowRepo.find({ where: { workspaceId } });
  }

  async findOne(id: string): Promise<Workflow> {
    const workflow = await this.workflowRepo.findOne({ where: { id } });
    if (!workflow) {
      throw new NotFoundException(`Workflow with ID ${id} not found`);
    }
    return workflow;
  }

  async create(workspaceId: string, name: string, description?: string): Promise<Workflow> {
    const workflow = this.workflowRepo.create({
      workspaceId,
      name,
      description,
    });
    return this.workflowRepo.save(workflow);
  }

  async update(id: string, attrs: Partial<Workflow>): Promise<Workflow> {
    const workflow = await this.findOne(id);
    Object.assign(workflow, attrs);
    return this.workflowRepo.save(workflow);
  }

  async remove(id: string): Promise<void> {
    const workflow = await this.findOne(id);
    await this.workflowRepo.remove(workflow);
  }

  // WorkflowVersion
  async getLatestVersion(workflowId: string): Promise<WorkflowVersion> {
    const workflow = await this.workflowRepo.findOne({
      where: { id: workflowId },
      relations: ['versions'],
    });
    if (!workflow || !workflow.versions.length) {
      throw new NotFoundException(`Workflow ${workflowId} has no versions`);
    }
    // Assuming versions are ordered by createdAt descending; we can sort
    const sorted = [...workflow.versions].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
    return sorted[0];
  }

  async createVersion(
    workflowId: string,
    definitionJson: Record<string, any>,
    createdBy: string,
  ): Promise<WorkflowVersion> {
    const workflow = await this.workflowRepo.findOne({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow ${workflowId} not found`);
    }
    const version = this.workflowVersionRepo.create({
      workflow,
      definitionJson,
      createdBy,
    });
    return this.workflowVersionRepo.save(version);
  }

  // Nodes
  async createNode(
    workflowVersionId: string,
    type: string,
    position_3d: { x: number; y: number; z: number },
    configuration?: Record<string, any>,
  ): Promise<Node> {
    const workflowVersion = await this.workflowVersionRepo.findOne({
      where: { id: workflowVersionId },
    });
    if (!workflowVersion) {
      throw new NotFoundException(
        `WorkflowVersion ${workflowVersionId} not found`,
      );
    }
    const node = this.nodeRepo.create({
      workflowVersion,
      type,
      position_3d,
      configuration,
    });
    return this.nodeRepo.save(node);
  }

  async updateNode(
    id: string,
    attrs: Partial<Node>,
  ): Promise<Node> {
    const node = await this.nodeRepo.findOne({ where: { id } });
    if (!node) {
      throw new NotFoundException(`Node ${id} not found`);
    }
    Object.assign(node, attrs);
    return this.nodeRepo.save(node);
  }

  async removeNode(id: string): Promise<void> {
    const node = await this.nodeRepo.findOne({ where: { id } });
    if (!node) {
      throw new NotFoundException(`Node ${id} not found`);
    }
    await this.nodeRepo.remove(node);
  }

  // Edges
  async createEdge(
    workflowVersionId: string,
    sourceNodeId: string,
    targetNodeId: string,
    label?: string,
  ): Promise<Edge> {
    const workflowVersion = await this.workflowVersionRepo.findOne({
      where: { id: workflowVersionId },
    });
    if (!workflowVersion) {
      throw new NotFoundException(
        `WorkflowVersion ${workflowVersionId} not found`,
      );
    }
    const edge = this.edgeRepo.create({
      workflowVersion,
      sourceNodeId,
      targetNodeId,
      label,
    });
    return this.edgeRepo.save(edge);
  }

  async updateEdge(
    id: string,
    attrs: Partial<Edge>,
  ): Promise<Edge> {
    const edge = await this.edgeRepo.findOne({ where: { id } });
    if (!edge) {
      throw new NotFoundException(`Edge ${id} not found`);
    }
    Object.assign(edge, attrs);
    return this.edgeRepo.save(edge);
  }

  async removeEdge(id: string): Promise<void> {
    const edge = await this.edgeRepo.findOne({ where: { id } });
    if (!edge) {
      throw new NotFoundException(`Edge ${id} not found`);
    }
    await this.edgeRepo.remove(edge);
  }
}