const RESPONSE = {
  NONE: 'No answer yet',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
};

function findCommonTimes(memberIds, availabilityByUser) {
  const freeCount = new Map();
  for (const times of availabilityByUser.values()) {
    for (const time of times) {
      freeCount.set(time, (freeCount.get(time) ?? 0) + 1);
    }
  }

  if (freeCount.size === 0) {
    return { mode: 'choose-freely', times: [], freeMembers: 0, totalMembers: memberIds.length };
  }

  const best = Math.max(...freeCount.values());
  const times = [...freeCount.keys()].filter((time) => freeCount.get(time) === best).sort();
  const mode = best === memberIds.length ? 'all-free' : 'most-free';
  return { mode, times, freeMembers: best, totalMembers: memberIds.length };
}

module.exports = { RESPONSE, findCommonTimes };
