export 'transport_assignment.dart';
export 'company_subscription.dart';
export 'transport_log.dart';
export 'vehicle.dart';
export 'company.dart';
export 'user.dart';
export 'table_type.dart';
export 'user_company_role.dart';
export 'subscription_package.dart';
export 'quote_movement.dart';
export 'route_point.dart';
export 'quote.dart';
export 'route_map.dart';
export 'route_segment.dart';
import 'package:quiver/core.dart';

T? checkOptional<T>(Optional<T?>? optional, T? Function()? def) {
  // No value given, just take default value
  if (optional == null) return def?.call();

  // We have an input value
  if (optional.isPresent) return optional.value;

  // We have a null inside the optional
  return null;
}
