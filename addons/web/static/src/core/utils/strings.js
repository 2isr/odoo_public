import { isObject } from "./objects";

/**
 * @template [T=unknown]
 * @typedef {[Record<string, T>] | T[]} Substitutions
 */

/**
 * @param {Substitutions} substitutions
 */
function hasSubstitutionDict(substitutions) {
    return substitutions.length === 1 && isObject(substitutions[0]);
}

const HTML_ESCAPED_CHARACTERS = [
    ["&", "&amp;"],
    ["<", "&lt;"],
    [">", "&gt;"],
    ["'", "&#x27;"],
    ['"', "&quot;"],
    ["`", "&#x60;"],
];

/**
 * Based on:
 * {@link http://stackoverflow.com/questions/46155/validate-email-address-in-javascript}
 */
const R_EMAIL =
    // eslint-disable-next-line no-useless-escape
    /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
const R_FALSY = /^false|0$/i;
const R_GENERIC_SUBSTITUTION = /(?<!%)%s/g;
const R_KEYED_SUBSTITUTION = /%\((?<key>[^)]+)\)s/g;
const R_NUMERIC = /^\d+$/;
const R_REGEX_CONTENT = /^\/(?<pattern>.*)\/(?<flags>[dgimsuvy]*)$/;
const R_REGEX_SPECIAL_CHARS = /[.*+?^${}()|[\]\\]/g;

export const nbsp = "\u00a0";

/**
 * Capitalizes a string: "abc def" => "Abc def"
 *
 * @param {string} str the input string
 * @returns {string}
 */
export function capitalize(str) {
    return str ? str[0].toUpperCase() + str.slice(1) : "";
}

/**
 * Creates a single regular expression from a list of parts (strings or other regular
 * expressions).
 *
 * All parts are concatenated as their string representations. If a regex part contains
 * a flag, it will be added to the resulting regex.
 *
 * @param {...(string | RegExp)} parts
 */
export function composeRegExp(...parts) {
    let regexContent = "";
    const flags = new Set();
    for (const part of parts) {
        if (typeof part === "string") {
            regexContent += part;
        } else {
            const match = String(part).match(R_REGEX_CONTENT);
            if (match) {
                regexContent += match[1];
            }
            if (part.hasIndices) {
                flags.add("d");
            }
            if (part.global) {
                flags.add("g");
            }
            if (part.ignoreCase) {
                flags.add("i");
            }
            if (part.multiline) {
                flags.add("m");
            }
            if (part.dotAll) {
                flags.add("s");
            }
            if (part.unicode) {
                flags.add("u");
            }
            if (part.unicodeSets) {
                flags.add("v");
            }
            if (part.sticky) {
                flags.add("y");
            }
        }
    }
    return new RegExp(regexContent, [...flags].join(""));
}

/**
 * Escapes HTML special characters in a given value.
 *
 * @param {unknown} [value]
 * @returns {string}
 */
export function escape(value) {
    if (typeof value !== "string") {
        return String(value ?? "");
    }
    for (const [char, replacer] of HTML_ESCAPED_CHARACTERS) {
        value = value.replaceAll(char, replacer);
    }
    return value;
}

/**
 * Escapes a pattern to use as a RegExp.
 *
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions#escaping}
 *
 * @param {string} pattern
 * @returns {string} escaped string to use as a RegExp
 */
export function escapeRegExp(pattern) {
    return pattern.replaceAll(R_REGEX_SPECIAL_CHARS, "\\$&");
}

/**
 * Parse the string to check if the value is true or false
 * If the string is empty, 0, False or false it's considered as false
 * The rest is considered as true
 *
 * @param {string} str
 * @param {boolean} [trueIfEmpty=false]
 * @returns {boolean}
 */
export function exprToBoolean(str, trueIfEmpty = false) {
    return str ? !R_FALSY.test(str) : trueIfEmpty;
}

/**
 * Generate a hash, also known as a 'digest', for the given string.
 * This algorithm is based on the Java hashString method
 * (see: https://docs.oracle.com/javase/7/docs/api/java/lang/String.html#hashCode()).
 * Please note that this hash function is non-cryptographic and does not exhibit collision resistance.
 *
 * If a cryptographic hash function is required, the digest() function of the SubtleCrypto
 * interface makes various hash functions available:
 * https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
 *
 * @param {string} str
 * @returns {string}
 */
export function hashCode(...strings) {
    const str = strings.join("\x1C");

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
    }

    // Convert the possibly negative number hash code into an 8 character
    // hexadecimal string
    return (hash + 16 ** 8).toString(16).slice(-8);
}

/**
 * Intersperses ``separator`` in ``str`` at the positions indicated by
 * ``indices``.
 *
 * ``indices`` is an array of relative offsets (from the previous insertion
 * position, starting from the end of the string) at which to insert
 * ``separator``.
 *
 * There are two special values:
 *
 * ``-1``
 *   indicates the insertion should end now
 * ``0``
 *   indicates that the previous section pattern should be repeated (until all
 *   of ``str`` is consumed)
 *
 * @param {string} str
 * @param {number[]} indices
 * @param {string} [separator=""]
 * @returns {string}
 */
export function intersperse(str, indices, separator) {
    /** @type {string[]} */
    const result = [];
    let last = str.length;
    for (let i = 0; i < indices.length; ++i) {
        let section = indices[i];
        if (section === -1 || last <= 0) {
            // Done with string, or -1 (stops formatting string)
            break;
        } else if (section === 0 && i === 0) {
            // repeats previous section, which there is none => stop
            break;
        } else if (section === 0) {
            // repeat previous section forever
            //noinspection AssignmentToForLoopParameterJS
            section = indices[--i];
        }
        result.unshift(str.substring(last - section, last));
        last -= section;
    }
    const substr = str.substring(0, last);
    if (substr) {
        result.unshift(substr);
    }
    return result.join(separator || "");
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isEmail(value) {
    return R_EMAIL.test(value);
}

/**
 * Return true if the string is composed of only digits
 *
 * @param {string} value
 * @returns {boolean}
 */
export function isNumeric(value) {
    return R_NUMERIC.test(value);
}

/**
 * @template T, M
 * @param {Substitutions<T>} substitutions
 * @param {(value: T) => M} mapFn
 * @returns {Substitutions<M>}
 */
export function mapSubstitutions(substitutions, mapFn) {
    if (hasSubstitutionDict(substitutions)) {
        const substitutionDict = {};
        for (const [key, value] of Object.entries(substitutions[0])) {
            substitutionDict[key] = mapFn(value);
        }
        return [substitutionDict];
    } else {
        return substitutions.map(mapFn);
    }
}

/**
 * Returns a string formatted using given values.
 * If the value is an object, its keys will replace `%(key)s` expressions.
 * If the values are a set of strings, they will replace `%s` expressions.
 * If no value is given, the string will not be formatted.
 *
 * @template T
 * @param {string} str
 * @param {Substitutions<T>} substitutions
 * @returns {string}
 */
export function sprintf(str, ...substitutions) {
    if (!substitutions.length) {
        // No substitutions => leave the string as is
        return str;
    }
    if (hasSubstitutionDict(substitutions)) {
        // Keyed substitutions
        const valuesDict = substitutions[0];
        return str.replaceAll(R_KEYED_SUBSTITUTION, (_match, value) => valuesDict[value]);
    } else {
        // Generic (%s) substitutions
        return String.raw({ raw: str.split(R_GENERIC_SUBSTITUTION) }, ...substitutions);
    }
}

/**
 * Generate a unique identifier (64 bits) in hexadecimal.
 *
 * @returns {string}
 */
export function uuid() {
    return crypto.randomUUID().split("-").slice(0, 3).join("");
}
