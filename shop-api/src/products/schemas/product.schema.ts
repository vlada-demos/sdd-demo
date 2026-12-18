import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export const PRODUCT_STATUSES = ['active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Product {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true, min: 0 })
  priceCents!: number;

  @Prop({ type: String, required: true, enum: PRODUCT_STATUSES, default: 'active' })
  status!: ProductStatus;

  @Prop({ required: true, min: 0, max: 5, default: 0 })
  sellerRating!: number;

  createdAt!: Date;

  @Prop({ type: Date, default: null })
  deletedAt!: Date | null;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ status: 1, createdAt: -1, _id: -1 });
