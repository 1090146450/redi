import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { WorkflowVersion } from './workflow-version.entity';

@Entity()
export class Edge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WorkflowVersion, workflowVersion => workflowVersion.edges)
  workflowVersion: WorkflowVersion;

  @Column({ type: 'uuid' })
  sourceNodeId: string;

  @Column({ type: 'uuid' })
  targetNodeId: string;

  @Column({ nullable: true })
  label?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}