import 'package:flutter/foundation.dart';
import 'package:quiver/core.dart';

import 'index.dart';

@immutable
class QuoteMovement {

  const QuoteMovement({
    this.id,
    this.companyId,
    this.quoteId,
    this.transportAssignmentId,
    this.materialType,
    this.loadWeightTons,
    this.pricePerTon,
    this.total,
    this.createdAt,
    this.updatedAt,
    this.createdBy,
  });

  final String? id;
  final String? companyId;
  final String? quoteId;
  final String? transportAssignmentId;
  final String? materialType;
  final double? loadWeightTons;
  final double? pricePerTon;
  final double? total;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final String? createdBy;

  factory QuoteMovement.fromJson(Map<String,dynamic> json) => QuoteMovement(
    id: json['id']?.toString(),
    companyId: json['company_id']?.toString(),
    quoteId: json['quote_id']?.toString(),
    transportAssignmentId: json['transport_assignment_id']?.toString(),
    materialType: json['material_type']?.toString(),
    loadWeightTons: json['load_weight_tons'] != null ? (json['load_weight_tons'] as num).toDouble() : null,
    pricePerTon: json['price_per_ton'] != null ? (json['price_per_ton'] as num).toDouble() : null,
    total: json['total'] != null ? (json['total'] as num).toDouble() : null,
    createdAt: json['created_at'] != null ? DateTime.parse(json['created_at'] as String) : null,
    updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at'] as String) : null,
    createdBy: json['created_by']?.toString()
  );
  
  Map<String, dynamic> toJson() => {
    'id': id,
    'company_id': companyId,
    'quote_id': quoteId,
    'transport_assignment_id': transportAssignmentId,
    'material_type': materialType,
    'load_weight_tons': loadWeightTons,
    'price_per_ton': pricePerTon,
    'total': total,
    'created_at': createdAt?.toIso8601String(),
    'updated_at': updatedAt?.toIso8601String(),
    'created_by': createdBy
  };

  QuoteMovement clone() => QuoteMovement(
    id: id,
    companyId: companyId,
    quoteId: quoteId,
    transportAssignmentId: transportAssignmentId,
    materialType: materialType,
    loadWeightTons: loadWeightTons,
    pricePerTon: pricePerTon,
    total: total,
    createdAt: createdAt,
    updatedAt: updatedAt,
    createdBy: createdBy
  );


  QuoteMovement copyWith({
    Optional<String?>? id,
    Optional<String?>? companyId,
    Optional<String?>? quoteId,
    Optional<String?>? transportAssignmentId,
    Optional<String?>? materialType,
    Optional<double?>? loadWeightTons,
    Optional<double?>? pricePerTon,
    Optional<double?>? total,
    Optional<DateTime?>? createdAt,
    Optional<DateTime?>? updatedAt,
    Optional<String?>? createdBy
  }) => QuoteMovement(
    id: checkOptional(id, () => this.id),
    companyId: checkOptional(companyId, () => this.companyId),
    quoteId: checkOptional(quoteId, () => this.quoteId),
    transportAssignmentId: checkOptional(transportAssignmentId, () => this.transportAssignmentId),
    materialType: checkOptional(materialType, () => this.materialType),
    loadWeightTons: checkOptional(loadWeightTons, () => this.loadWeightTons),
    pricePerTon: checkOptional(pricePerTon, () => this.pricePerTon),
    total: checkOptional(total, () => this.total),
    createdAt: checkOptional(createdAt, () => this.createdAt),
    updatedAt: checkOptional(updatedAt, () => this.updatedAt),
    createdBy: checkOptional(createdBy, () => this.createdBy),
  );

  @override
  bool operator ==(Object other) => identical(this, other)
    || other is QuoteMovement && id == other.id && companyId == other.companyId && quoteId == other.quoteId && transportAssignmentId == other.transportAssignmentId && materialType == other.materialType && loadWeightTons == other.loadWeightTons && pricePerTon == other.pricePerTon && total == other.total && createdAt == other.createdAt && updatedAt == other.updatedAt && createdBy == other.createdBy;

  @override
  int get hashCode => id.hashCode ^ companyId.hashCode ^ quoteId.hashCode ^ transportAssignmentId.hashCode ^ materialType.hashCode ^ loadWeightTons.hashCode ^ pricePerTon.hashCode ^ total.hashCode ^ createdAt.hashCode ^ updatedAt.hashCode ^ createdBy.hashCode;
}
