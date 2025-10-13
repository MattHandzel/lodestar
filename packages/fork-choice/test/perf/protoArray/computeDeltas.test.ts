import {beforeAll, bench, describe, setBenchOpts} from "@chainsafe/benchmark";
import {EffectiveBalanceIncrements, getEffectiveBalanceIncrementsZeroed} from "@lodestar/state-transition";
import {computeDeltas} from "../../../src/protoArray/computeDeltas.js";
// import {VoteTracker} from "../../../src/protoArray/interface.js";

describe("computeDeltas", () => {
  let oldBalances: EffectiveBalanceIncrements;
  let newBalances: EffectiveBalanceIncrements;

  const oneHourProtoNodes = (60 * 60) / 12;
  const fourHourProtoNodes = 4 * oneHourProtoNodes;
  const oneDayProtoNodes = 24 * oneHourProtoNodes;
  const numValidators = [1_400_000, 2_100_000];
  for (const numValidator of numValidators) {
    beforeAll(
      () => {
        oldBalances = getEffectiveBalanceIncrementsZeroed(numValidator);
        newBalances = getEffectiveBalanceIncrementsZeroed(numValidator);

        for (let i = 0; i < numValidator; i++) {
          oldBalances[i] = 32;
          newBalances[i] = 32;
        }
      },
      2 * 60 * 1000
    );

    setBenchOpts({
      minMs: 30 * 1000,
      maxMs: 40 * 1000,
    });

    for (const numProtoNode of [oneHourProtoNodes, fourHourProtoNodes, oneDayProtoNodes]) {
      bench({
        id: `computeDeltas ${numValidator} validators ${numProtoNode} proto nodes`,
        beforeEach: () => {
          // const votes: VoteTracker[] = [];
          const voteCurrentIndices: (number | null)[] = [];
          voteCurrentIndices.length = numValidator;
          const voteNextIndices: (number | null)[] = [];
          voteNextIndices.length = numValidator;
          // const epoch = 100_000;
          for (let i = 0; i < numValidator; i++) {
            // votes.push({
            //   currentIndex: Math.floor(numProtoNode / 2),
            //   nextIndex: Math.floor(numProtoNode / 2) + 1,
            //   nextEpoch: epoch,
            // });
            voteCurrentIndices[i] = Math.floor(numProtoNode / 2);
            voteNextIndices[i] = Math.floor(numProtoNode / 2) + 1;
          }
          // return votes;
          return {voteCurrentIndices, voteNextIndices}
        },
        fn: ({voteCurrentIndices, voteNextIndices}) => {
          computeDeltas(numProtoNode, voteCurrentIndices, voteNextIndices, oldBalances, newBalances, new Set([1, 2, 3, 4, 5]));
        },
      });
    }
  }
});
