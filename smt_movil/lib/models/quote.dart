import 'package:flutter/foundation.dart';
import 'package:quiver/core.dart';

import 'index.dart';

@immutable
class Quote {

  const Quote({
    this.id,
    this.companyId,
    this.quoteDate,
    this.materialType,
    this.pricePerTon,
    this.createdAt,
    this.updatedAt,
    this.createdBy,
  });

  final String? id;
  final String? companyId;
  final String? quoteDate;
  final String? materialType;
  final double? pricePerTon;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final String? createdBy;

  factory Quote.fromJson(Map<String,dynamic> json) => Quote(
    id: json['id']?.toString(),
    companyId: json['company_id']?.toString(),
    quoteDate: json['quote_date']?.toString(),
    materialType: json['material_type']?.toString(),
    pricePerTon: json['price_per_ton'] != null ? (json['price_per_ton'] as num).toDouble() : null,
    createdAt: json['created_at'] != null ? DateTime.parse(json['created_at'] as String) : null,
    updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at'] as String) : null,
    createdBy: json['created_by']?.toString()
  );
  
  Map<String, dynamic> toJson() => {
    'id': id,
    'company_id': companyId,
    'quote_date': quoteDate,
    'material_type': materialType,
    'price_per_ton': pricePerTon,
    'created_at': createdAt?.toIso8601String(),
    'updated_at': updatedAt?.toIso8601String(),
    'created_by': createdBy
  };

  Quote clone() => Quote(
    id: id,
    companyId: companyId,
    quoteDate: quoteDate,
    materialType: materialType,
    pricePerTon: pricePerTon,
    createdAt: createdAt,
    updatedAt: updatedAt,
    createdBy: createdBy
  );


  Quote copyWith({
    Optional<String?>? id,
    Optional<String?>? companyId,
    Optional<String?>? quoteDate,
    Optional<String?>? materialType,
    Optional<double?>? pricePerTon,
    Optional<DateTime?>? createdAt,
    Optional<DateTime?>? updatedAt,
    Optional<String?>? createdBy
  }) => Quote(
    id: checkOptional(id, () => this.id),
    companyId: checkOptional(companyId, () => this.companyId),
    quoteDate: checkOptional(quoteDate, () => this.quoteDate),
    materialType: checkOptional(materialType, () => this.materialType),
    pricePerTon: checkOptional(pricePerTon, () => this.pricePerTon),
    createdAt: checkOptional(createdAt, () => this.createdAt),
    updatedAt: checkOptional(updatedAt, () => this.updatedAt),
    createdBy: checkOptional(createdBy, () => this.createdBy),
  );

  @override
  bool operator ==(Object other) => identical(this, other)
    || other is Quote && id == other.id && companyId == other.companyId && quoteDate == other.quoteDate && materialType == other.materialType && pricePerTon == other.pricePerTon && createdAt == other.createdAt && updatedAt == other.updatedAt && createdBy == other.createdBy;

  @override
  int get hashCode => id.hashCode ^ companyId.hashCode ^ quoteDate.hashCode ^ materialType.hashCode ^ pricePerTon.hashCode ^ createdAt.hashCode ^ updatedAt.hashCode ^ createdBy.hashCode;
}
