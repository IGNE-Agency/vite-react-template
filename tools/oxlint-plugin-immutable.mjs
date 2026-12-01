// The `immutable` lint plugin, loaded by `.oxlintrc.json` via `jsPlugins`.
// Plain JS, because oxlint does not export its plugin types for consumers.

const isReference = (node, name) =>
	node.typeName.type === "Identifier" &&
	node.typeName.name === name;

const isMutableMember = member =>
	(member.type === "TSPropertySignature" ||
		member.type === "TSIndexSignature") &&
	!member.readonly;

const isReadonlyMapped = node =>
	node.readonly === true || node.readonly === "+";

const wrapInReadonly = node => fixer => [
	fixer.insertTextBefore(node, "Readonly<"),
	fixer.insertTextAfter(node, ">"),
];

const objectProblem = node => ({
	node,
	message:
		"Object type is mutable. Wrap it in `Readonly<…>`.",
	fix: wrapInReadonly(node),
});

const collectProblems = (node, found, covered) => {
	if (!node) {
		return found;
	}
	switch (node.type) {
		case "TSTypeLiteral":
			if (!covered && node.members.some(isMutableMember)) {
				found.push(objectProblem(node));
			}
			for (const member of node.members) {
				if (
					member.type === "TSPropertySignature" ||
					member.type === "TSIndexSignature"
				) {
					collectProblems(
						member.typeAnnotation?.typeAnnotation,
						found,
						false,
					);
				}
			}
			return found;
		case "TSMappedType":
			if (!covered && !isReadonlyMapped(node)) {
				found.push(objectProblem(node));
			}
			return collectProblems(
				node.typeAnnotation,
				found,
				false,
			);
		case "TSArrayType":
			return collectProblems(
				node.elementType,
				found,
				false,
			);
		case "TSTupleType":
			for (const element of node.elementTypes) {
				collectProblems(element, found, false);
			}
			return found;
		case "TSNamedTupleMember":
			return collectProblems(
				node.elementType,
				found,
				false,
			);
		case "TSOptionalType":
		case "TSRestType":
			return collectProblems(
				node.typeAnnotation,
				found,
				false,
			);
		case "TSTypeOperator":
			return node.operator === "readonly"
				? collectProblems(node.typeAnnotation, found, false)
				: found;
		case "TSUnionType":
		case "TSIntersectionType":
			for (const part of node.types) {
				collectProblems(part, found, covered);
			}
			return found;
		case "TSParenthesizedType":
			return collectProblems(
				node.typeAnnotation,
				found,
				covered,
			);
		case "TSTypeReference": {
			if (!covered && isReference(node, "Record")) {
				found.push(objectProblem(node));
			}
			const wraps = isReference(node, "Readonly");
			for (const argument of node.typeArguments?.params ??
				[]) {
				collectProblems(argument, found, wraps);
			}
			return found;
		}
		default:
			return found;
	}
};

const requireReadonly = {
	meta: {
		type: "problem",
		fixable: "code",
		docs: {
			description:
				"Require the object types a type alias declares or a variable is annotated with, records, mapped types and index signatures included, to be immutable by wrapping them in `Readonly<…>`. Opt out per line with `// oxlint-disable-next-line immutable/require-readonly`.",
		},
	},
	create(context) {
		const check = type => {
			for (const problem of collectProblems(
				type,
				[],
				false,
			)) {
				context.report(problem);
			}
		};
		return {
			TSTypeAliasDeclaration(node) {
				check(node.typeAnnotation);
			},
			VariableDeclarator(node) {
				check(node.id.typeAnnotation?.typeAnnotation);
			},
		};
	},
};

export default {
	meta: { name: "immutable" },
	rules: { "require-readonly": requireReadonly },
};
