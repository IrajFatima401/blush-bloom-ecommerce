import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'promo_codes' })
export class PromoCode {
  @PrimaryColumn({ type: 'varchar', length: 30 })
  code: string;

  @Column({ name: 'discount_percent', type: 'integer' })
  discountPercent: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
