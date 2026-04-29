import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, OneToMany } from 'typeorm';
import { Workflow } from './workflow.entity';
import { Node } from './node.entity';
import { Edge } from './edge.entity';
import { User } from '../users/user.entity';

@Entity()
export class WorkflowVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Workflow, workflow => workflow.versions)
  workflow: Workflow;

  @Column({ type: 'json' })
  definitionJson: Record<string, any>;

  @Column({ type: 'uuid' })
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Node, node => node.workflowVersion)
  nodes: Node[];

  @OneToMany(() => Edge, edge => edge.workflowVersion)
  edges: Edge[];
}